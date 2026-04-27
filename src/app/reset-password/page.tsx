import { ResetPasswordShell } from "@/components/reset-password-shell";
import { getServerSupabaseClient } from "@/lib/supabase-server";

export default async function ResetPasswordPage() {
  const supabase = await getServerSupabaseClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return <ResetPasswordShell hasSession={Boolean(user)} />;
}
