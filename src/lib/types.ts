export type SheetColumn = {
  id?: string;
  key: string;
  label: string;
  kind: "text" | "status" | "person" | "timeline" | "progress" | "health" | "schedule";
  width: number;
};

export type SheetStatus = "On Track" | "At Risk" | "Blocked" | "Planned";
export type SheetHealth = "Healthy" | "Watching" | "Escalated";
export type UserRole = "admin" | "manager" | "agent";
export type OperationsModule = string; // Re-added for backward compatibility

export type Department = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
};

export type RowComment = {
  id: string;
  row_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: "mention" | "assignment" | "update";
  data: unknown;
  read_at: string | null;
  created_at: string;
};

export type SheetRow = {
  id: string;
  cells: Record<string, string | number | boolean | null>;
  position: number;
  comments?: RowComment[];
};

export type SheetForm = {
  id: string;
  sheet_id: string;
  name: string;
  description: string;
  is_public: boolean;
  fields: {
    key: string;
    label: string;
    required: boolean;
  }[];
};

export type SheetSummary = {
  id: string;
  name: string;
  module: string;
  ownerName: string;
  lastActivityLabel: string;
  rowCount: number;
};

export type Metric = {
  label: string;
  value: string;
  helper: string;
};

export type Highlight = {
  label: string;
  value: string;
  helper: string;
};

export type WorkspaceSnapshot = {
  source: "mock" | "supabase";
  authEnabled: boolean;
  workspaceId: string;
  name: string;
  description: string;
  user: {
    id: string;
    email: string;
    fullName?: string;
    role: UserRole;
  } | null;
  adminUsers: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    status: "active" | "invited";
  }[];
  departments: Department[];
  notifications: Notification[];
  modules: {
    id: string;
    label: string;
    description: string;
    icon?: string;
  }[];
  activeModule: string;
  metrics: Metric[];
  highlights: Highlight[];
  sheets: SheetSummary[];
  activeSheet: {
    id: string;
    name: string;
    module: string;
    ownerName: string;
    lastActivityLabel: string;
    columns: SheetColumn[];
    rows: SheetRow[];
    forms: SheetForm[];
  };
};
