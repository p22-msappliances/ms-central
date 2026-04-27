import { getMockWorkspaceSnapshot } from "@/lib/mock-data";
import { moduleDefinitions } from "@/lib/sheet-templates";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getServerSupabaseClient } from "@/lib/supabase-server";
import {
  type Highlight,
  type Metric,
  type OperationsModule,
  type SheetColumn,
  type SheetRow,
  type SheetSummary,
  type UserRole,
  type WorkspaceSnapshot,
  type SheetForm,
  type Notification,
  type RowComment,
} from "@/lib/types";

type WorkspaceRecord = {
  id: string;
  name: string;
  description: string | null;
};

type SheetRecord = {
  id: string;
  workspace_id: string;
  name: string;
  module: OperationsModule | null;
  owner_name: string;
  last_activity_label: string | null;
};

type SheetColumnRecord = {
  id: string;
  key: string;
  label: string;
  kind: SheetColumn["kind"];
  width: number;
};

type SheetRowRecord = {
  id: string;
  position: number;
  cells: Record<string, string | number | boolean | null>;
};

type ProfileRecord = {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  status: "active" | "invited" | null;
};

type DepartmentRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
};

export async function getWorkspaceSnapshot(
  selectedModule: OperationsModule = "sales",
  selectedSheetId?: string,
): Promise<WorkspaceSnapshot> {
  const authEnabled = isSupabaseConfigured();
  const supabase = await getServerSupabaseClient();

  if (!supabase) {
    return getMockWorkspaceSnapshot(selectedModule, selectedSheetId);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      source: "supabase",
      authEnabled,
      workspaceId: "workspace-ms-appliances",
      name: "MS Appliances",
      description: "Please sign in to access the workspace.",
      user: null,
      adminUsers: [],
      departments: [],
      notifications: [],
      modules: moduleDefinitions,
      activeModule: selectedModule,
      metrics: [],
      highlights: [],
      sheets: [],
      activeSheet: {
        id: "none",
        name: "Not Authenticated",
        module: selectedModule,
        ownerName: "None",
        lastActivityLabel: "N/A",
        columns: [],
        rows: [],
        forms: [],
      },
    };
  }

  const { data: workspaces, error: workspaceError } = await supabase
    .from("workspaces")
    .select("id, name, description")
    .limit(1);

  if (workspaceError || !workspaces?.length) {
    return {
      source: "supabase",
      authEnabled,
      workspaceId: "workspace-ms-appliances",
      name: "MS Appliances",
      description: "Database is configured but no workspace was found. Please check your Supabase project.",
      user: {
        id: user.id,
        email: user.email ?? "unknown@example.com",
        role: "agent",
      },
      adminUsers: [],
      departments: [],
      notifications: [],
      modules: moduleDefinitions,
      activeModule: selectedModule,
      metrics: buildMetrics(selectedModule, []),
      highlights: buildHighlights(selectedModule, []),
      sheets: [],
      activeSheet: {
        id: "none",
        name: "No Sheets Found",
        module: selectedModule,
        ownerName: "None",
        lastActivityLabel: "N/A",
        columns: [],
        rows: [],
        forms: [],
      },
    };
  }

  const workspace = workspaces[0] as WorkspaceRecord;
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, status");

  const typedProfiles = (profiles as ProfileRecord[] | null) ?? [];
  const currentProfile = typedProfiles.find((profile) => profile.id === user.id);

  const { data: dbDepartments } = await supabase
    .from("departments")
    .select("id, name, slug, description, icon")
    .eq("workspace_id", workspace.id);

  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, user_id, type, data, read_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const typedDepartments = (dbDepartments as DepartmentRecord[] | null) ?? [];
  const modules = typedDepartments.length > 0 
    ? typedDepartments.map(d => ({ 
        id: d.slug, 
        label: d.name, 
        description: d.description ?? "", 
        icon: d.icon ?? "IconFolder" 
      }))
    : moduleDefinitions;

  const { data: sheets, error: sheetError } = await supabase
    .from("sheets")
    .select("id, workspace_id, name, module, owner_name, last_activity_label")
    .eq("workspace_id", workspace.id)
    .eq("module", selectedModule)
    .order("created_at", { ascending: true });

  if (sheetError || !sheets?.length) {
    return {
      source: "supabase",
      authEnabled,
      workspaceId: workspace.id,
      name: workspace.name || "MS Appliances",
      description: workspace.description ?? "Internal operating system.",
      modules,
      activeModule: selectedModule,
      departments: typedDepartments.map(d => ({ ...d, description: d.description ?? "", icon: d.icon ?? "IconFolder" })),
      notifications: (notifications as Notification[] | null) ?? [],
      user: {
        id: user.id,
        email: user.email ?? "unknown@example.com",
        fullName: currentProfile?.full_name ?? undefined,
        role: currentProfile?.role ?? "agent",
      },
      adminUsers: buildAdminUsers(typedProfiles, currentProfile?.role ?? "agent"),
      metrics: buildMetrics(selectedModule, []),
      highlights: buildHighlights(selectedModule, []),
      sheets: [],
      activeSheet: {
        id: "none",
        name: "No Sheets in Module",
        module: selectedModule,
        ownerName: "None",
        lastActivityLabel: "N/A",
        columns: [],
        rows: [],
        forms: [],
      },
    };
  }

  const typedSheets = sheets as SheetRecord[];
  const activeSheetId = typedSheets.some((sheet) => sheet.id === selectedSheetId)
    ? selectedSheetId
    : typedSheets[0].id;
  const activeSheet = typedSheets.find((sheet) => sheet.id === activeSheetId) ?? typedSheets[0];

  const [{ data: columns }, { data: activeRows }, { data: allRows }, { data: forms }] = await Promise.all([
    supabase
      .from("sheet_columns")
      .select("id, key, label, kind, width")
      .eq("sheet_id", activeSheet.id)
      .order("position", { ascending: true }),
    supabase
      .from("sheet_rows")
      .select("id, position, cells")
      .eq("sheet_id", activeSheet.id)
      .order("position", { ascending: true }),
    supabase
      .from("sheet_rows")
      .select("sheet_id")
      .in(
        "sheet_id",
        typedSheets.map((sheet) => sheet.id),
      ),
    supabase
      .from("sheet_forms")
      .select("id, sheet_id, name, description, is_public, fields")
      .eq("sheet_id", activeSheet.id),
  ]);

  const { data: comments } = await supabase
    .from("row_comments")
    .select(`
      id, 
      row_id, 
      user_id, 
      content, 
      created_at,
      profiles:user_id (full_name, email)
    `)
    .in("row_id", (activeRows ?? []).map((r: { id: string }) => r.id));

  const safeRows: SheetRow[] = ((activeRows as SheetRowRecord[] | null) ?? []).map(row => ({
    id: row.id,
    position: row.position,
    cells: row.cells,
    comments: (comments as (RowComment & { profiles: { full_name: string | null; email: string } })[] | null)
      ?.filter(c => c.row_id === row.id)
      .map(c => ({
        id: c.id,
        row_id: c.row_id,
        user_id: c.user_id,
        user_name: c.profiles?.full_name || c.profiles?.email || "Unknown",
        content: c.content,
        created_at: c.created_at
      })) ?? []
  }));

  const rowCountBySheet = ((allRows as { sheet_id: string }[] | null) ?? []).reduce<
    Record<string, number>
  >((accumulator, row) => {
    accumulator[row.sheet_id] = (accumulator[row.sheet_id] ?? 0) + 1;
    return accumulator;
  }, {});

  const sheetSummaries: SheetSummary[] = typedSheets.map((sheet) => ({
    id: sheet.id,
    name: sheet.name,
    module: sheet.module ?? selectedModule,
    ownerName: sheet.owner_name,
    lastActivityLabel: sheet.last_activity_label ?? "Recently updated",
    rowCount: rowCountBySheet[sheet.id] ?? 0,
  }));

  const safeColumns = (columns as SheetColumnRecord[] | null) ?? [];

  return {
    source: "supabase",
    authEnabled,
    workspaceId: workspace.id,
    name: workspace.name || "MS Appliances",
    description:
      workspace.description ??
      "Internal operating system for appliance sales, customer support, and return workflows.",
    user: {
      id: user.id,
      email: user.email ?? "unknown@example.com",
      fullName: currentProfile?.full_name ?? undefined,
      role: currentProfile?.role ?? "agent",
    },
    adminUsers: buildAdminUsers(typedProfiles, currentProfile?.role ?? "agent"),
    departments: typedDepartments.map(d => ({ ...d, description: d.description ?? "", icon: d.icon ?? "IconFolder" })),
    notifications: (notifications as Notification[] | null) ?? [],
    modules,
    activeModule: selectedModule,
    metrics: buildMetrics(selectedModule, safeRows),
    highlights: buildHighlights(selectedModule, safeRows),
    sheets: sheetSummaries,
    activeSheet: {
      id: activeSheet.id,
      name: activeSheet.name,
      module: activeSheet.module ?? selectedModule,
      ownerName: activeSheet.owner_name,
      lastActivityLabel: activeSheet.last_activity_label ?? "Recently updated",
      columns: safeColumns,
      rows: safeRows,
      forms: (forms as SheetForm[] | null) ?? [],
    },
  };
}

export async function getFormById(id: string): Promise<SheetForm | null> {
  const supabase = await getServerSupabaseClient();
  
  if (!supabase || id.startsWith("mock-")) {
    return {
      id: id,
      sheet_id: "mock-sheet",
      name: "Mock Intake Form",
      description: "This is a preview of the public form system.",
      is_public: true,
      fields: []
    };
  }

  const { data } = await supabase
    .from("sheet_forms")
    .select("id, sheet_id, name, description, is_public, fields")
    .eq("id", id)
    .single();

  return data as SheetForm | null;
}

function buildAdminUsers(profiles: ProfileRecord[], role: UserRole) {
  if (role !== "admin" && role !== "manager") {
    return [];
  }

  return profiles.map((profile) => ({
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name ?? "Unnamed user",
    role: profile.role,
    status: profile.status ?? "active",
  }));
}

function buildMetrics(moduleId: OperationsModule, rows: SheetRow[]): Metric[] {
  if (!rows.length) {
    return [
      { label: "Projects on track", value: "0%", helper: "Add your first rows" },
      { label: "Average progress", value: "0%", helper: "No tracked work yet" },
      { label: "Active contributors", value: "0", helper: "Invite owners into the sheet" },
      { label: "Risk flags", value: "0", helper: "Nothing is escalated yet" },
    ];
  }

  const onTrack = rows.filter((row) => row.cells.status === "On Track").length;
  const riskFlags = rows.filter((row) => row.cells.health !== "Healthy").length;
  const progressAverage = Math.round(
    rows.reduce((total, row) => total + Number(row.cells.progress ?? 0), 0) / rows.length,
  );

  const label = moduleId === "sales" ? "Deals progressing" : "Active items on track";

  return [
    {
      label,
      value: `${Math.round((onTrack / rows.length) * 100)}%`,
      helper: `${onTrack} of ${rows.length} active initiatives`,
    },
    {
      label: "Average progress",
      value: `${progressAverage}%`,
      helper: "Calculated from current sheet rows",
    },
    {
      label: "Active contributors",
      value: `${new Set(rows.map((row) => row.cells.owner)).size}`,
      helper: "Unique owners across visible rows",
    },
    {
      label: "Risk flags",
      value: `${riskFlags}`,
      helper: "Items marked watching or escalated",
    },
  ];
}

function buildHighlights(moduleId: OperationsModule, rows: SheetRow[]): Highlight[] {
  if (!rows.length) {
    return [
      { label: "Portfolio health", value: "Empty", helper: "Seed your first initiative" },
      { label: "Next milestone", value: "TBD", helper: "No timeline entered yet" },
      { label: "Critical path", value: "None", helper: "No active blockers" },
    ];
  }

  const blockedCount = rows.filter((row) => row.cells.status === "Blocked").length;
  const nextMilestone = [...rows]
    .sort((left, right) => String(left.cells.timeline ?? "").localeCompare(String(right.cells.timeline ?? "")))[0]
    ?.cells.timeline;

  return [
    {
      label: moduleId === "sales" ? "Forecast health" : "Workflow health",
      value: blockedCount > 0 ? "Needs attention" : "Stable",
      helper: blockedCount > 0 ? `${blockedCount} blocked stream(s)` : "No blocked work",
    },
    {
      label: "Next milestone",
      value: String(nextMilestone ?? "TBD"),
      helper: "Earliest visible timeline window",
    },
    {
      label: "Critical path",
      value: String(rows.find((row) => row.cells.health === "Escalated")?.cells.title ?? "Execution review"),
      helper: "Highest-severity active item",
    },
  ];
}
