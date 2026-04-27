import { AuthShell } from "@/components/auth-shell";
import { WorkspaceShell } from "@/components/workspace-shell";
import { getWorkspaceSnapshot } from "@/lib/data";
import { type OperationsModule } from "@/lib/types";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ module?: string; sheet?: string }>;
}) {
  const params = await searchParams;
  const moduleId = normalizeModule(params.module);
  const workspace = await getWorkspaceSnapshot(moduleId, params.sheet);

  if (workspace.authEnabled && !workspace.user) {
    return <AuthShell />;
  }

  return <WorkspaceShell workspace={workspace} />;
}

function normalizeModule(value?: string): OperationsModule {
  switch (value) {
    case "customer-service":
    case "ra":
    case "rfc":
    case "da":
    case "sales":
      return value;
    default:
      return "sales";
  }
}
