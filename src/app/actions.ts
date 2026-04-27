"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTemplateColumns } from "@/lib/sheet-templates";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { getServerSupabaseClient } from "@/lib/supabase-server";
import { type ActionState } from "@/lib/action-state";
import { type OperationsModule, type UserRole, type SheetColumn } from "@/lib/types";

export async function signInAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await getServerSupabaseClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured for auth yet.",
    };
  }

  if (!email || !password) {
    return {
      status: "error",
      message: "Enter your email and password.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  redirect("/");
}

export async function signOutAction() {
  const supabase = await getServerSupabaseClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  redirect("/");
}

export async function requestPasswordResetAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await getServerSupabaseClient();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured for auth yet.",
    };
  }

  if (!email) {
    return {
      status: "error",
      message: "Enter the user email address first.",
    };
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  return {
    status: "success",
    message: "Password reset email sent.",
  };
}

export async function updatePasswordAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await getServerSupabaseClient();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!supabase) {
    return {
      status: "error",
      message: "Supabase is not configured for auth yet.",
    };
  }

  if (!password || password.length < 8) {
    return {
      status: "error",
      message: "Use a password with at least 8 characters.",
    };
  }

  if (password !== confirmPassword) {
    return {
      status: "error",
      message: "Passwords do not match.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Reset session expired. Request a new password reset email.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  return {
    status: "success",
    message: "Password updated. You can sign in with the new password now.",
  };
}

export async function createSheetAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const workspaceId = String(formData.get("workspaceId") ?? "");
  const moduleId = String(formData.get("module") ?? "sales") as OperationsModule;
  const name = String(formData.get("name") ?? "").trim();
  const ownerName = String(formData.get("ownerName") ?? "").trim();

  if (!workspaceId || !name || !ownerName) {
    return;
  }

  const { data: insertedSheet, error } = await supabase
    .from("sheets")
    .insert({
      workspace_id: workspaceId,
      name,
      module: moduleId,
      owner_name: ownerName,
      last_activity_label: "just now",
    })
    .select("id")
    .single();

  if (error || !insertedSheet) {
    return;
  }

  await supabase.from("sheet_columns").insert(
    getTemplateColumns(moduleId).map((column, index) => ({
      sheet_id: insertedSheet.id,
      position: index + 1,
      ...column,
    })),
  );

  revalidatePath("/");
  redirect(`/?module=${moduleId}&sheet=${insertedSheet.id}`);
}

export async function createRowAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const sheetId = String(formData.get("sheetId") ?? "");

  if (!sheetId) {
    return;
  }

  // Extract all cells from formData, excluding internal fields
  const cells: Record<string, FormDataEntryValue> = {};
  for (const [key, value] of formData.entries()) {
    if (key !== "sheetId" && key !== "rowId") {
      cells[key] = value;
    }
  }

  const { data: lastRow } = await supabase
    .from("sheet_rows")
    .select("position")
    .eq("sheet_id", sheetId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabase.from("sheet_rows").insert({
    sheet_id: sheetId,
    position: (lastRow?.position ?? 0) + 1,
    cells,
    // Keep old columns updated for backward compatibility if they exist
    title: String(cells.title ?? "New Row"),
    status: String(cells.status ?? "Planned"),
    owner: String(cells.owner ?? "Unassigned"),
    timeline: String(cells.timeline ?? "TBD"),
    progress: normalizeProgress(cells.progress),
    health: String(cells.health ?? "Healthy"),
    notes: String(cells.notes ?? ""),
  });

  const { data: newRow } = await supabase
    .from("sheet_rows")
    .select("id")
    .eq("sheet_id", sheetId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (newRow && (!cells.owner || cells.owner === "Unassigned")) {
    // Automated assignment removed per user feedback
  }

  await touchSheet(supabase, sheetId);
  revalidatePath("/");
}

export async function updateRowAction(id: string, sheetId: string, formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const rowId = String(formData.get("rowId") ?? "");
  // const sheetId = String(formData.get("sheetId") ?? "");

  if (!rowId || !sheetId) {
    return;
  }

  const cells: Record<string, FormDataEntryValue> = {};
  for (const [key, value] of formData.entries()) {
    if (key !== "sheetId" && key !== "rowId") {
      cells[key] = value;
    }
  }

  await supabase
    .from("sheet_rows")
    .update({
      cells,
      title: String(cells.title ?? "Updated Row"),
      status: String(cells.status ?? "Planned"),
      owner: String(cells.owner ?? "Unassigned"),
      timeline: String(cells.timeline ?? "TBD"),
      progress: normalizeProgress(cells.progress),
      health: String(cells.health ?? "Healthy"),
      notes: String(cells.notes ?? ""),
    })
    .eq("id", rowId);

  if (!cells.owner || cells.owner === "Unassigned") {
    // Automated assignment removed per user feedback
  }

  await touchSheet(supabase, sheetId);
  revalidatePath("/");
}

export async function addColumnAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const sheetId = String(formData.get("sheetId") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  const kind = String(formData.get("kind") ?? "text") as SheetColumn["kind"];

  if (!sheetId || !label) {
    return;
  }

  const key = label.toLowerCase().replace(/[^a-z0-9]/g, "_");

  const { data: lastCol } = await supabase
    .from("sheet_columns")
    .select("position")
    .eq("sheet_id", sheetId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabase.from("sheet_columns").insert({
    sheet_id: sheetId,
    key,
    label,
    kind,
    position: (lastCol?.position ?? 0) + 1,
    width: 160,
  });

  revalidatePath("/");
}

export async function deleteSheetAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const sheetId = String(formData.get("sheetId") ?? "");
  const moduleId = String(formData.get("module") ?? "sales");

  if (!sheetId) return;

  await supabase.from("sheets").delete().eq("id", sheetId);
  
  revalidatePath("/");
  redirect(`/?module=${moduleId}`);
}

export async function deleteRowAction(id: string, formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const rowId = String(formData.get("rowId") ?? "");
  
  if (!rowId) return;

  await supabase.from("sheet_rows").delete().eq("id", rowId);
  
  revalidatePath("/");
}

export async function addCommentAction(formData: FormData) {
  const { supabase, user } = await requireAuthedSupabase();
  const rowId = String(formData.get("rowId") ?? "");
  const content = String(formData.get("content") ?? "").trim();

  if (!rowId || !content) return;

  const { data: comment, error } = await supabase.from("row_comments").insert({
    row_id: rowId,
    user_id: user.id,
    content
  }).select().single();

  if (error) return;

  // Handle mentions (simple implementation)
  const mentions = content.match(/@[\w.-]+/g);
  if (mentions) {
    for (const mention of mentions) {
      const email = mention.substring(1);
      const { data: targetProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (targetProfile) {
        await supabase.from("notifications").insert({
          user_id: targetProfile.id,
          type: "mention",
          data: {
            commentId: comment.id,
            rowId,
            mentioner: user.email
          }
        });
      }
    }
  }

  revalidatePath("/");
}

export async function reorderColumnsAction(sheetId: string, columnIds: string[]) {
  const { supabase } = await requireAuthedSupabase();

  for (let i = 0; i < columnIds.length; i++) {
    await supabase
      .from("sheet_columns")
      .update({ position: i + 1 })
      .eq("id", columnIds[i])
      .eq("sheet_id", sheetId);
  }

  revalidatePath("/");
}

export async function createDepartmentAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase({ requireAdmin: true });
  const workspaceId = String(formData.get("workspaceId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!workspaceId || !name) return;

  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "-");

  await supabase.from("departments").insert({
    workspace_id: workspaceId,
    name,
    slug,
    description,
    icon: "IconFolder"
  });

  revalidatePath("/");
}

export async function createUserAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { role } = await requireAuthedSupabase({ requireAdmin: true });
  const adminClient = getSupabaseAdminClient();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const newRole = String(formData.get("role") ?? "agent") as UserRole;

  if (!adminClient) {
    return {
      status: "error",
      message: "Missing SUPABASE_SERVICE_ROLE_KEY for admin user management.",
    };
  }

  if (role !== "admin") {
    return {
      status: "error",
      message: "Only admins can create users.",
    };
  }

  if (!email || !password || !fullName) {
    return {
      status: "error",
      message: "Email, password, and full name are required.",
    };
  }

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role: newRole,
    },
  });

  if (error || !data.user) {
    return {
      status: "error",
      message: error?.message ?? "Unable to create user.",
    };
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: data.user.id,
    email,
    full_name: fullName,
    role: newRole,
    status: "active",
  });

  if (profileError) {
    return {
      status: "error",
      message: profileError.message,
    };
  }

  revalidatePath("/");
  return {
    status: "success",
    message: `Created ${email} as ${newRole}.`,
  };
}

export async function adminSendPasswordResetAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { role } = await requireAuthedSupabase({ requireAdmin: true });

  if (role !== "admin") {
    return {
      status: "error",
      message: "Only admins can send reset emails.",
    };
  }

  return requestPasswordResetAction(_, formData);
}

export async function createFormAction(formData: FormData) {
  const { supabase } = await requireAuthedSupabase();
  const sheetId = String(formData.get("sheetId") ?? "");
  const name = String(formData.get("name") ?? "New Form");
  const isPublic = formData.get("is_public") === "true";

  if (!sheetId) return;

  const { data: columns } = await supabase
    .from("sheet_columns")
    .select("key, label")
    .eq("sheet_id", sheetId);

  const fields = (columns ?? []).map(col => ({
    key: col.key,
    label: col.label,
    required: true
  }));

  const { error } = await supabase.from("sheet_forms").insert({
    sheet_id: sheetId,
    name,
    is_public: isPublic,
    fields
  });

  if (error) console.error("Form creation error:", error);

  revalidatePath("/");
}

export async function submitPublicFormAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await getServerSupabaseClient();
  if (!supabase) return { status: "error", message: "Supabase not configured" };

  const sheetId = String(formData.get("sheetId") ?? "");
  if (!sheetId) return { status: "error", message: "Missing sheet ID" };

  const cells: Record<string, FormDataEntryValue> = {};
  for (const [key, value] of formData.entries()) {
    if (key !== "sheetId") {
      cells[key] = value;
    }
  }

  // Use the security definer function we created in the migration
  const { error } = await supabase.rpc("public_insert_row", {
    p_sheet_id: sheetId,
    p_cells: cells
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  return { status: "success", message: "Form submitted successfully!" };
}

export async function markNotificationAsReadAction(notificationId: string) {
  const { supabase } = await requireAuthedSupabase();

  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId);

  revalidatePath("/");
}

async function requireAuthedSupabase(options?: { requireAdmin?: boolean }) {
  const supabase = await getServerSupabaseClient();

  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Authentication required.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (options?.requireAdmin && profile?.role !== "admin") {
    throw new Error("Admin access required.");
  }

  return {
    supabase,
    user,
    role: (profile?.role as UserRole | undefined) ?? "agent",
  };
}

async function touchSheet(
  supabase: NonNullable<Awaited<ReturnType<typeof getServerSupabaseClient>>>,
  sheetId: string,
) {
  await supabase
    .from("sheets")
    .update({ last_activity_label: "just now" })
    .eq("id", sheetId);
}

function normalizeProgress(value: FormDataEntryValue | null) {
  const parsed = Number(value ?? 0);

  if (Number.isNaN(parsed)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(parsed)));
}
