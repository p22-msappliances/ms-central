"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useMemo, useState, useEffect } from "react";
import {
  Badge,
  Group,
  PasswordInput,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Accordion,
  AppShell,
  Menu,
  SegmentedControl,
  ActionIcon,
  Tooltip,
  Popover,
  Box,
  Title,
  Drawer,
  Indicator,
  Avatar,
  Divider,
  ScrollArea,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { getClientSupabase } from "@/lib/supabase";
import {
  IconChartBar,
  IconChecklist,

  IconBell, 
  IconMessage, 
  IconTrash, 
  IconSettings,
  IconSend,
  IconMenu2,
  IconChevronDown,
  IconUserCircle,
  IconShare,
  IconDeviceFloppy,
  IconBuildingCommunity,
  IconBellOff,
  IconChecks,
  IconUserPlus,
} from "@tabler/icons-react";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { notifications as toast } from "@mantine/notifications";
import {
  adminSendPasswordResetAction,
  createUserAction,
  createRowAction,
  createSheetAction,
  signOutAction,
  updateRowAction,
  addColumnAction,
  createFormAction,
  deleteSheetAction,
  deleteRowAction,
  addCommentAction,
  createDepartmentAction,
  reorderColumnsAction,
  markNotificationAsReadAction,
} from "@/app/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type SheetHealth,
  type SheetRow,
  type SheetStatus,
  type UserRole,
  type WorkspaceSnapshot,
  type Notification,
  type SheetColumn,
} from "@/lib/types";
import { idleActionState } from "@/lib/action-state";

const badgeColorByStatus: Record<SheetStatus, string> = {
  "On Track": "green",
  "At Risk": "yellow",
  Blocked: "red",
  Planned: "blue",
};

const badgeColorByHealth: Record<SheetHealth, string> = {
  Healthy: "green",
  Watching: "yellow",
  Escalated: "red",
};

const statusOptions: SheetStatus[] = ["On Track", "At Risk", "Blocked", "Planned"];
const healthOptions: SheetHealth[] = ["Healthy", "Watching", "Escalated"];

const viewTabs = [
  { id: "grid", label: "Grid", icon: IconChecklist },
  { id: "board", label: "Board", icon: IconLayoutBoardSplit },
  { id: "dashboard", label: "Dashboard", icon: IconChartBar },
  { id: "forms", label: "Forms", icon: IconSparkles },
] as const;

const moduleIcons: Record<string, typeof IconWallet> = {
  sales: IconWallet,
  "customer-service": IconHeadset,
  ra: IconTruckReturn,
  rfc: IconReceiptRefund,
  da: IconSparkles,
};

type ViewId = (typeof viewTabs)[number]["id"] | "settings";

interface NotificationData {
  mentioner?: string;
  commentId?: string;
  rowId?: string;
}

export function WorkspaceShell({
  workspace,
}: {
  workspace: WorkspaceSnapshot;
}) {
  const router = useRouter();
  const [activeView, setActiveView] = useState<ViewId>("grid");
  const [] = useDisclosure(false);
  const [isCreatingRow, rowDisclosure] = useDisclosure(false);
  const [isAddingColumn, columnDisclosure] = useDisclosure(false);
  const [selectedRow, setSelectedRow] = useState<SheetRow | null>(null);
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false);

  const groupedRows = useMemo(
    () => groupRowsByStatus(workspace.activeSheet.rows),
    [workspace.activeSheet.rows],
  );

  // Derived state for the badge text
  const workspaceStatus = useMemo(() => {
    return workspace.source === "supabase"
      ? "Live"
      : "Preview";
  }, [workspace.source]);


  useEffect(() => {
    const supabase = getClientSupabase();
    if (!supabase) return;

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sheets' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sheet_columns' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sheet_rows' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'row_comments' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${workspace.user?.id}` },
        (payload) => {
          const newNotif = payload.new as Notification;
          const notifData = newNotif.data as NotificationData;
          toast.show({
            title: newNotif.type === 'mention' ? 'New Mention' : 'New Notification',
            message: newNotif.type === 'mention' 
              ? `${notifData.mentioner || 'Someone'} mentioned you in a comment.` 
              : 'You have a new update.',
            color: 'lime',
            icon: <IconBell size={18} />,
          });
          router.refresh();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => router.refresh()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'departments' },
        () => router.refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router, workspace.user?.id]);

  return (
    <AppShell
      header={{ height: 64 }}
      padding="md"
    >
      <AppShell.Header className="bg-[linear-gradient(140deg,rgba(20,45,28,0.94),rgba(17,78,86,0.86))] border-b border-white/10 px-6 flex items-center justify-between text-white backdrop-blur-md">
        {/* Left Section: Nav + Brand */}
        <Group gap="xl">
          <Group gap="md">
            <ActionIcon variant="subtle" color="white" onClick={toggleNav} size="lg" radius="xl" className="hover:bg-white/10">
              <IconMenu2 size={24} />
            </ActionIcon>
            
            <Group gap="xs" className="cursor-pointer" onClick={() => router.push('/')}>
              <ThemeIcon color="lime" radius="md" variant="light" size="lg">
                <IconBuildingCommunity size={20} />
              </ThemeIcon>
              <div className="hidden sm:block">
                <Text fw={800} size="xl" className="tracking-tighter leading-none">GridForge</Text>
                <Text size="xs" className="text-lime-400/80 font-bold uppercase tracking-widest" style={{ fontSize: '9px' }}>MS Appliances Hub</Text>
              </div>
            </Group>
          </Group>

          <Divider orientation="vertical" h={24} color="white/20" className="hidden lg:block" />

          <Group gap="sm" className="hidden lg:flex">
            <Text size="sm" fw={600} className="text-white/90">{workspace.activeSheet.name}</Text>
            <Popover width={280} position="bottom" withArrow shadow="md" radius="md">
              <Popover.Target>
                <Badge 
                  variant="filled" 
                  color="lime.7" 
                  radius="sm" 
                  className="cursor-pointer hover:scale-105 transition"
                  size="sm"
                >
                  {workspaceStatus}
                </Badge>
              </Popover.Target>
              <Popover.Dropdown p="md" className="bg-[color:var(--mantine-color-body)] border-[color:var(--border)]">
                <Text size="xs" tt="uppercase" fw={700} c="dimmed" mb="xs">Workspace Rollup</Text>
                <Stack gap="xs">
                  {workspace.metrics.map(m => (
                    <Group key={m.label} justify="space-between">
                      <Text size="sm" fw={500}>{m.label}</Text>
                      <Badge variant="light" color="lime">{m.value}</Badge>
                    </Group>
                  ))}
                </Stack>
              </Popover.Dropdown>
            </Popover>
          </Group>
        </Group>

        {/* Center Section: View Switcher */}
        <div className="absolute left-1/2 -translate-x-1/2 hidden sm:block">
          <SegmentedControl
            value={activeView}
            onChange={(v) => setActiveView(v as ViewId)}
            data={viewTabs.map(t => ({ 
              value: t.id, 
              label: (
                <Group gap={6} wrap="nowrap">
                  <t.icon size={14} />
                  <span className="hidden lg:inline">{t.label}</span>
                </Group>
              ) 
            }))}
            color="lime"
            radius="xl"
            size="sm"
            className="bg-black/20 border border-white/5"
            styles={{
              root: { backgroundColor: 'transparent' },
              indicator: { backgroundColor: 'var(--mantine-color-lime-7)' },
              control: { border: 'none' },
              label: { color: 'white', fontWeight: 600, paddingLeft: 12, paddingRight: 12 }
            }}
          />
        </div>

        {/* Right Section: Actions + System */}
        <Group gap="md">
          <Group gap="xs" className="hidden sm:flex">
            <Menu shadow="md" width={220} radius="md" transitionProps={{ transition: 'pop-top-right' }}>
              <Menu.Target>
                <Button size="sm" variant="filled" color="lime.8" className="shadow-sm border border-lime-600/50">
                  <IconPlus size={18} className="mr-2" />
                  Actions
                  <IconChevronDown size={14} className="ml-2 opacity-60" />
                </Button>
              </Menu.Target>
              <Menu.Dropdown className="border-[color:var(--border)]">
                <Menu.Label>Records</Menu.Label>
                <Menu.Item leftSection={<IconPlus size={16} />} onClick={rowDisclosure.open}>
                  New row
                </Menu.Item>
                <Menu.Item leftSection={<IconLayoutBoardSplit size={16} />} onClick={columnDisclosure.open}>
                  Add column
                </Menu.Item>
                <Menu.Divider />
                <Menu.Label>Management</Menu.Label>
                <Menu.Item leftSection={<IconFolderPlus size={16} />} onClick={sheetDisclosure.open}>
                  New sheet
                </Menu.Item>
                <Menu.Item leftSection={<IconShare size={16} />}>
                  Share access
                </Menu.Item>
                <Menu.Item leftSection={<IconDeviceFloppy size={16} />}>
                  Save view layout
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item 
                  color="red" 
                  leftSection={<IconTrash size={16} />}
                  onClick={() => {
                    if (confirm("Delete this sheet? This cannot be undone.")) {
                      const formData = new FormData();
                      formData.append("sheetId", workspace.activeSheet.id);
                      formData.append("module", workspace.activeModule);
                      deleteSheetAction(formData);
                    }
                  }}
                >
                  Delete sheet
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>

          <Divider orientation="vertical" h={24} color="white/20" className="hidden sm:block" />

          <Group gap="xs">
            <NotificationBell notifications={workspace.notifications} />
            <ThemeToggle />
            
            <Menu shadow="md" width={240} radius="md" position="bottom-end" transitionProps={{ transition: 'pop-top-right' }}>
              <Menu.Target>
                <Avatar 
                  radius="xl" 
                  color="lime" 
                  variant="light" 
                  className="cursor-pointer border border-white/20 hover:scale-105 transition shadow-sm"
                  size="md"
                >
                  {workspace.user?.email?.[0].toUpperCase() || 'U'}
                </Avatar>
              </Menu.Target>
              <Menu.Dropdown className="border-[color:var(--border)]">
                <Menu.Label>Signed in as</Menu.Label>
                <Menu.Item leftSection={<IconUserCircle size={16} />} disabled>
                  <Text size="xs" fw={700} truncate>{workspace.user?.email}</Text>
                </Menu.Item>
                <Menu.Item leftSection={<IconShieldCheck size={16} />} disabled>
                  <Badge size="xs" variant="light" color="lime">{workspace.user?.role}</Badge>
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item leftSection={<IconSettings size={16} />} onClick={() => setActiveView("settings")}>
                  System Settings
                </Menu.Item>
                <Menu.Divider />
                <form action={signOutAction}>
                  <Menu.Item 
                    type="submit" 
                    color="red" 
                    leftSection={<IconLogout size={16} />}
                  >
                    Logout
                  </Menu.Item>
                </form>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <Drawer
        opened={navOpened}
        onClose={closeNav}
        title={<Text fw={800} size="lg" c="lime.9" className="tracking-tight">Workspace Control</Text>}
        size="md"
        styles={{ 
          header: { borderBottom: '1px solid var(--border)', marginBottom: '1rem', padding: '1.25rem 1.5rem' },
          content: { backgroundColor: 'var(--mantine-color-body)' },
          body: { padding: '0 1.5rem 1.5rem' }
        }}
      >
        <Stack gap="xl">
          <section className="sm:hidden">
            <Text fw={700} size="sm" tt="uppercase" c="dimmed" mb="md">Switch Perspective</Text>
            <SegmentedControl
              value={activeView}
              onChange={(v) => {
                setActiveView(v as ViewId);
                closeNav();
              }}
              data={viewTabs.map(t => ({ 
                value: t.id, 
                label: (
                  <Group gap={6} wrap="nowrap" justify="center">
                    <t.icon size={14} />
                    <span>{t.label}</span>
                  </Group>
                ) 
              }))}
              color="lime"
              radius="md"
              fullWidth
            />
          </section>

          <section>
            <Text fw={700} size="sm" tt="uppercase" c="dimmed" mb="md">Workspace Health</Text>
            <SimpleGrid cols={2} spacing="md">
              {workspace.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--accent)]/30 p-4"
                >
                  <Text size="xs" tt="uppercase" c="dimmed">
                    {metric.label}
                  </Text>
                  <div className="mt-1">
                    <p className="text-xl font-semibold">{metric.value}</p>
                    <p className="text-[10px] text-[color:var(--muted-foreground)]">
                      {metric.helper}
                    </p>
                  </div>
                </div>
              ))}
            </SimpleGrid>
          </section>

          <Divider />

          <section>
            <Text fw={700} size="sm" tt="uppercase" c="dimmed" mb="md">Departments</Text>
            <Stack gap="xs">
              {workspace.modules.map((moduleItem) => {
                const Icon = moduleIcons[moduleItem.id] || IconFolderPlus;
                const isActive = moduleItem.id === workspace.activeModule;

                return (
                  <Link 
                    key={moduleItem.id} 
                    className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 transition ${ 
                      isActive 
                        ? "border-transparent bg-[color:var(--primary)] text-[color:var(--primary-foreground)]" 
                        : "border-[color:var(--border)] bg-[color:var(--accent)]/40 hover:bg-[color:var(--accent)]" 
                    } hover:scale-105 transition-all duration-300`} 
                    href={`/?module=${moduleItem.id}`}
                    onClick={closeNav}
                  >
                    <Group gap="sm">
                      <ThemeIcon
                        color={isActive ? "dark" : "green"}
                        radius="xl"
                        variant={isActive ? "white" : "light"}
                      >
                        <Icon size={16} />
                      </ThemeIcon>
                      <div>
                        <Text size="sm" fw={600}>{moduleItem.label}</Text>
                        <Text size="xs" className={isActive ? "text-white/70" : "text-dimmed"}>
                          {moduleItem.description}
                        </Text>
                      </div>
                    </Group>
                    {isActive && <IconChecklist size={16} />}
                  </Link>
                );
              })}
            </Stack>
          </section>

          <section>
            <Group justify="space-between" mb="md">
              <Text fw={700} size="sm" tt="uppercase" c="dimmed">Active Sheets</Text>
              <Badge variant="light" color="green">{workspace.sheets.length}</Badge>
            </Group>
            <ScrollArea h={200} type="auto">
              <Stack gap="xs">
                {workspace.sheets.map((sheet) => {
                  const isActive = sheet.id === workspace.activeSheet.id;

                  return (
                    <Link 
                      key={sheet.id} 
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 transition ${ 
                        isActive 
                          ? "border-transparent bg-[color:var(--primary)] text-[color:var(--primary-foreground)]" 
                          : "border-[color:var(--border)] bg-[color:var(--accent)]/40 hover:bg-[color:var(--accent)]" 
                      } hover:scale-105 transition-all duration-300`} 
                      href={`/?module=${sheet.module}&sheet=${sheet.id}`}
                      onClick={closeNav}
                    >
                      <div>
                        <Text size="sm" fw={600}>{sheet.name}</Text>
                        <Text size="xs" className={isActive ? "text-white/70" : "text-dimmed"}>
                          {sheet.ownerName} · {sheet.rowCount} rows
                        </Text>
                      </div>
                    </Link>
                  );
                })}
              </Stack>
            </ScrollArea>
          </section>

          {(workspace.user?.role === "admin" || workspace.user?.role === "manager") && (
            <Accordion variant="separated" radius="xl">
              <Accordion.Item value="admin-panel" className="border-[color:var(--border)] bg-[color:var(--accent)]/40">
                <Accordion.Control>
                  <Group gap="xs">
                    <IconShieldCheck size={18} />
                    <Text fw={600} size="sm">User Management</Text>
                  </Group>
                </Accordion.Control>
                <Accordion.Panel>
                  <AdminUsersPanel 
                    users={workspace.adminUsers} 
                    currentUserRole={workspace.user?.role || "agent"} 
                  />
                </Accordion.Panel>
              </Accordion.Item>
            </Accordion>
          )}
        </Stack>
      </Drawer>

      <AppShell.Main className="min-h-screen bg-[color:var(--mantine-color-body)]">
        <Drawer
          opened={!!selectedRow}
          onClose={() => setSelectedRow(null)}
          title={selectedRow?.cells.title || "Row Details"}
          position="right"
          size="md"
          styles={{ header: { borderBottom: '1px solid var(--border)' } }}
        >
          {selectedRow && (
            <RowDetailsContent 
              row={selectedRow} 
              users={workspace.adminUsers} 
              currentUserId={workspace.user?.id || ""} 
            />
          )}
        </Drawer>

        <div className="mx-auto flex flex-col gap-6 max-w-7xl">
          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <Title order={2} className="tracking-tight text-3xl font-bold">
                  {workspace.activeSheet.name}
                </Title>
                <Text size="sm" c="dimmed">
                  {workspace.modules.find((item) => item.id === workspace.activeModule)?.label} · 
                  Owner: {workspace.activeSheet.ownerName} · 
                  {workspace.activeSheet.rows.length} rows
                </Text>
              </div>
            </div>

            {isCreatingRow && workspace.user && (
              <CreateRowForm
                ownerFallback={workspace.user.email}
                sheetId={workspace.activeSheet.id}
                columns={workspace.activeSheet.columns}
              />
            )}

            {isAddingColumn && workspace.user && (
              <AddColumnForm sheetId={workspace.activeSheet.id} />
            )}

            <div className="mt-6">
              {activeView === "grid" && (
                <GridView
                  columns={workspace.activeSheet.columns}
                  rows={workspace.activeSheet.rows}
                  sheetId={workspace.activeSheet.id}
                  onSelectRow={setSelectedRow}
                />
              )}
              {activeView === "board" && <BoardView groups={groupedRows} />}
              {activeView === "dashboard" && (
                <DashboardView workspace={workspace} groupedRows={groupedRows} />
              )}
              {activeView === "forms" && (
                <FormsView 
                  sheetId={workspace.activeSheet.id} 
                  forms={workspace.activeSheet.forms} 
                />
              )}
              {activeView === "settings" && (
                <SettingsView workspaceId={workspace.workspaceId} />
              )}
            </div>
          </section>
        </div>
      </AppShell.Main>
    </AppShell>
  );
}

function SettingsView({ workspaceId }: { workspaceId: string }): React.JSX.Element {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace Settings</CardTitle>
        <CardDescription>Manage your departments and workspace configuration.</CardDescription>
      </CardHeader>
      <CardContent>
        <Stack gap="xl">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <IconSettings size={20} className="text-lime-600" />
              <Text fw={700} size="lg">Add New Department</Text>
            </div>
            <form action={createDepartmentAction} className="grid gap-4 bg-[color:var(--accent)]/20 p-6 rounded-2xl border border-[color:var(--border)]">
              <input name="workspaceId" type="hidden" value={workspaceId} />
              <TextInput label="Department Name" name="name" placeholder="e.g. Logistics, HR, Finance" required radius="md" />
              <Textarea label="Department Description" name="description" placeholder="What does this department track?" radius="md" minRows={2} />
              <Group justify="flex-end">
                <Button type="submit" className="px-8">
                  <IconPlus size={18} className="mr-2" />
                  Create Department
                </Button>
              </Group>
            </form>
          </section>
        </Stack>
      </CardContent>
    </Card>
  );
}

function AdminUsersPanel({
  users,
  currentUserRole
}: {
  users: WorkspaceSnapshot["adminUsers"];
  currentUserRole: UserRole;
}) {
  const [state, formAction, pending] = useActionState(createUserAction, idleActionState);
  const [resetState, resetFormAction, resetPending] = useActionState(
    adminSendPasswordResetAction,
    idleActionState,
  );

  return (
    <div className="space-y-4">
      {currentUserRole === "admin" && (
        <form action={formAction} className="grid gap-3">
          <TextInput label="Full name" name="fullName" placeholder="Alex Rivera" required />
          <TextInput label="Email" name="email" placeholder="alex@msappliances.com" required />
          <PasswordInput
            label="Temporary password"
            leftSection={<IconKey size={14} />}
            name="password"
            placeholder="Set initial password"
            required
          />
          <label className="grid gap-1 text-sm">
            <span>Role</span>
            <select className={selectClassName} defaultValue="agent" name="role">
              {(["admin", "manager", "agent"] as UserRole[]).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={pending} size="sm" type="submit">
            {pending ? "Creating..." : "Create user"}
          </Button>
        </form>
      )}
      {state.status !== "idle" && (
        <p
          className={`text-sm ${
            state.status === "success" ? "text-lime-700 dark:text-lime-300" : "text-red-700 dark:text-red-300"
          }`}
        >
          {state.message}
        </p>
      )}
      <div className="grid gap-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="rounded-xl border border-[color:var(--border)] bg-[color:var(--card)] px-3 py-2"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{user.fullName}</p>
                <p className="text-xs text-[color:var(--muted-foreground)]">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge color={user.role === "admin" ? "red" : user.role === "manager" ? "blue" : "gray"} variant="light">
                  {user.role}
                </Badge>
                <Badge color={user.status === "active" ? "green" : "yellow"} variant="dot">
                  {user.status}
                </Badge>
                {currentUserRole === "admin" && (
                  <form action={resetFormAction}>
                    <input name="email" type="hidden" value={user.email} />
                    <Button disabled={resetPending} size="sm" type="submit" variant="outline">
                      Reset password
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {resetState.status !== "idle" && (
        <p
          className={`text-sm ${
            resetState.status === "success"
              ? "text-lime-700 dark:text-lime-300"
              : "text-red-700 dark:text-red-300"
          }`}
        >
          {resetState.message}
        </p>
      )}
    </div>
  );
}

function CreateRowForm({
  sheetId,
  columns,
  ownerFallback,
}: {
  sheetId: string;
  columns: WorkspaceSnapshot["activeSheet"]["columns"];
  ownerFallback: string;
}) {
  return (
    <form
      action={createRowAction}
      className="grid gap-3 rounded-[var(--radius)] border border-[color:var(--border)] bg-[color:var(--accent)]/35 p-4 md:grid-cols-2"
    >
      <input name="sheetId" type="hidden" value={sheetId} />
      {columns.map((col) => {
        if (col.kind === "status") {
          return (
            <label key={col.key} className="grid gap-1 text-sm">
              <span>{col.label}</span>
              <select className={selectClassName} defaultValue="Planned" name={col.key}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          );
        }
        if (col.kind === "health") {
          return (
            <label key={col.key} className="grid gap-1 text-sm">
              <span>{col.label}</span>
              <select className={selectClassName} defaultValue="Healthy" name={col.key}>
                {healthOptions.map((health) => (
                  <option key={health} value={health}>
                    {health}
                  </option>
                ))}
              </select>
            </label>
          );
        }
        if (col.kind === "progress") {
          return (
            <label key={col.key} className="grid gap-1 text-sm">
              <span>{col.label}</span>
              <input
                className={inputClassName}
                defaultValue="0"
                max="100"
                min="0"
                name={col.key}
                type="number"
              />
            </label>
          );
        }
        if (col.key === "notes") {
          return (
            <div key={col.key} className="md:col-span-1"> {/* Adjusted col-span */}
              <Textarea autosize label={col.label} minRows={2} name={col.key} placeholder="Notes" />
            </div>
          );
        }
        return (
          <TextInput
            key={col.key}
            label={col.label}
            name={col.key}
            placeholder={col.label}
            defaultValue={col.key === "owner" ? ownerFallback.split("@")[0] : ""}
            required={col.key === "title"}
          />
        );
      })}
      <div className="md:col-span-2 flex justify-end">
        <Button type="submit">Create row</Button>
      </div>
    </form>
  );
}

function GridView({
  columns,
  rows,
  sheetId,
  onSelectRow,
}: {
  columns: WorkspaceSnapshot["activeSheet"]["columns"];
  rows: SheetRow[];
  sheetId: string;
  onSelectRow?: (row: SheetRow) => void;
}) {
  const [localColumns, setLocalColumns] = useState(columns);

  useEffect(() => {
    setLocalColumns(columns);
  }, [columns]);

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    
    const items: (SheetColumn | { id: string; label: string })[] = [...localColumns, { id: 'actions-column', label: 'Actions' }];
    const [removed] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, removed);
    
    const newOrder = items.filter(i => i.id !== 'actions-column') as SheetColumn[];
    setLocalColumns(newOrder);

    await reorderColumnsAction(sheetId, newOrder.map(c => c.id as string));
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="overflow-hidden rounded-[var(--radius)] border border-[color:var(--border)]">
        <div className="overflow-x-auto">
          <div className="table min-w-full border-collapse">
            <Droppable droppableId="columns" direction="horizontal">
              {(provided) => (
                <div 
                  className="table-header-group bg-[color:var(--accent)]/60 text-left"
                >
                  <div 
                    className="table-row"
                    {...provided.droppableProps} 
                    ref={provided.innerRef}
                  >
                    {localColumns.map((column, index) => (
                      <Draggable key={column.id || column.key} draggableId={String(column.id || column.key)} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="table-cell border-b border-r border-[color:var(--grid-line)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--muted-foreground)]"
                            style={{ 
                              ...provided.draggableProps.style,
                              minWidth: column.width 
                            }}
                          >
                            <div className="flex items-center gap-2 cursor-grab hover:text-lime-600 transition">
                              <IconLayoutBoardSplit size={14} />
                              {column.label}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    <Draggable draggableId="actions-column" index={localColumns.length}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="table-cell border-b border-r border-[color:var(--grid-line)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--muted-foreground)]"
                          style={{ 
                            ...provided.draggableProps.style,
                            minWidth: 150 
                          }}
                        >
                          Actions
                        </div>
                      )}
                    </Draggable>
                  </div>
                </div>
              )}
            </Droppable>
            <div className="table-row-group">
              {rows.map((row) => (
                <EditableRow key={row.id} row={row} sheetId={sheetId} columns={localColumns} onSelectRow={onSelectRow} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </DragDropContext>
  );
}

function EditableRow({ 
  row, 
  sheetId, 
  columns,
  onSelectRow 
}: { 
  row: SheetRow; 
  sheetId: string; 
  columns: WorkspaceSnapshot["activeSheet"]["columns"];
  onSelectRow?: (row: SheetRow) => void;
}) {
  const updateRowWithFormData = updateRowAction.bind(null, row.id, sheetId);
  const deleteRowWithFormData = deleteRowAction.bind(null, row.id);

  return (
    <form 
      action={updateRowWithFormData}
      className="table-row bg-[color:var(--card)]/55 align-top transition hover:bg-[color:var(--accent)]/45"
    >
        <div className="hidden">
            <input name="rowId" type="hidden" value={row.id} />
            <input name="sheetId" type="hidden" value={sheetId} />
        </div>

        {columns.map((col) => (
          <div key={col.key} className="table-cell border-b border-r border-[color:var(--grid-line)] p-3">
            {col.kind === "status" ? (
              <select className={selectClassName} defaultValue={String(row.cells[col.key] ?? "Planned")} name={col.key}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            ) : col.kind === "health" ? (
              <select className={selectClassName} defaultValue={String(row.cells[col.key] ?? "Healthy")} name={col.key}>
                {healthOptions.map((health) => (
                  <option key={health} value={health}>{health}</option>
                ))}
              </select>
            ) : col.kind === "progress" ? (
              <div className="flex flex-col gap-2">
                <input
                  className={inputClassName}
                  defaultValue={Number(row.cells[col.key] ?? 0)}
                  max="100"
                  min="0"
                  name={col.key}
                  type="number"
                />
                <Progress color="green" radius="xl" value={Number(row.cells[col.key] || 0)} />
              </div>
            ) : col.key === "notes" ? (
              <div className="md:col-span-1">
                <Textarea autosize minRows={2} name={col.key} placeholder="Notes" defaultValue={String(row.cells[col.key] ?? "")} />
              </div>
            ) : (
              <input 
                className={inputClassName} 
                defaultValue={String(row.cells[col.key] ?? "")} 
                name={col.key} 
              />
            )}
          </div>
        ))}
        
        <div className="table-cell border-b border-[color:var(--grid-line)] p-3">
          <div className="flex items-center gap-2">
            <Button size="sm" type="submit">Save</Button>
            <ActionIcon 
              color="red" 
              variant="subtle" 
              onClick={() => confirm("Delete this row?") && deleteRowWithFormData(new FormData())} 
              className="hover:bg-red-500/30 transition-colors duration-300"
              type="button"
            >
              <IconTrash size={16} />
            </ActionIcon>
            <ActionIcon variant="subtle" onClick={() => onSelectRow?.(row)} type="button">
              <IconMessage size={16} />
            </ActionIcon>
          </div>
        </div>
    </form>
  );
}

function BoardView({ groups }: { groups: Record<string, SheetRow[]> }) {
  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {Object.entries(groups).map(([status, rows]) => (
        <div
          key={status}
          className="rounded-[var(--radius)] border border-[color:var(--border)] bg-[color:var(--accent)]/35 p-3"
        >
          <div className="mb-3 flex items-center justify-between">
            <Badge color={badgeColorByStatus[status as SheetStatus] ?? "gray"}>{status}</Badge>
            <span className="text-xs text-[color:var(--muted-foreground)]">{rows.length} cards</span>
          </div>
          <div className="space-y-3">
            {rows.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] p-4"
              >
                <Text fw={600}>{row.cells.title || "Untitled"}</Text>
                <Text size="sm" c="dimmed" mt={6}>
                  {row.cells.notes}
                </Text>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
                    {row.cells.owner}
                  </span>
                  <Badge color={badgeColorByHealth[row.cells.health as SheetHealth] ?? "gray"} variant="light">
                    {row.cells.health}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardView({
  workspace,
  groupedRows,
}: {
  workspace: WorkspaceSnapshot;
  groupedRows: Record<string, SheetRow[]>;
}) {
  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, md: 2, xl: 4 }}>
        {workspace.metrics.map((metric) => (
          <Card key={metric.label} className="shadow-none">
            <CardContent>
              <Text size="xs" tt="uppercase" c="dimmed">
                {metric.label}
              </Text>
              <p className="mt-2 text-3xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
                {metric.helper}
              </p>
            </CardContent>
          </Card>
        ))}
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, xl: 2 }}>
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
            <CardDescription>Instant portfolio rollup across active initiatives.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(groupedRows).map(([status, rows]) => (
              <div key={status} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{status}</span>
                  <span className="font-mono">
                    {rows.length}/{workspace.activeSheet.rows.length || 1}
                  </span>
                </div>
                <Progress
                  value={(rows.length / Math.max(workspace.activeSheet.rows.length, 1)) * 100}
                  color={badgeColorByStatus[status as SheetStatus] ?? "gray"}
                  radius="xl"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leadership Notes</CardTitle>
            <CardDescription>Quick copy block for weekly operating reviews.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--accent)]/40 p-4">
              <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                The active sheet updates in real time after edits. Use this panel as the
                executive rollup for top risks, launch timing, and ownership changes.
              </p>
            </div>
            <Button className="w-full">Copy weekly summary</Button>
          </CardContent>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}

function groupRowsByStatus(rows: SheetRow[]) {
  return rows.reduce<Record<string, SheetRow[]>>((accumulator, row) => {
    const status = String(row.cells.status || "Planned");
    if (!accumulator[status]) {
      accumulator[status] = [];
    }

    accumulator[status].push(row);
    return accumulator;
  }, {});
}

function FormsView({
  sheetId,
  forms,
}: {
  sheetId: string;
  forms: WorkspaceSnapshot["activeSheet"]["forms"];
}) {
  return (
    <Stack gap="xl">
      <Card>
        <CardHeader>
          <CardTitle>Public Forms</CardTitle>
          <CardDescription>
            Create forms that anyone can fill out to add rows to this sheet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createFormAction}>
            <input name="sheetId" type="hidden" value={sheetId} />
            <Group align="flex-end">
              <TextInput label="Form Name" name="name" placeholder="Contact Support" required />
              <Button type="submit">Create New Form</Button>
            </Group>
          </form>
        </CardContent>
      </Card>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        {forms.map((form) => (
          <Card key={form.id}>
            <CardHeader>
              <CardTitle>{form.name}</CardTitle>
              <CardDescription>
                {form.is_public ? "Publicly accessible" : "Private form"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--accent)]/30 p-4">
                <Text size="sm" c="dimmed" mb={8}>Public Link:</Text>
                <code className="block break-all rounded bg-[color:var(--accent)] p-2 text-xs">
                  {typeof window !== "undefined" ? `${window.location.origin}/f/${form.id}` : `/f/${form.id}`}
                </code>
              </div>
              <Link href={`/f/${form.id}`} target="_blank" className="w-full">
                <Button variant="outline" className="w-full hover:scale-105 transition-all duration-300">
                  View Live Form
                </Button>
              </Link>

            </CardContent>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}

function AddColumnForm({ sheetId }: { sheetId: string }) {
  return (
    <form
      action={addColumnAction}
      className="grid gap-3 rounded-[var(--radius)] border border-[color:var(--border)] bg-[color:var(--accent)]/35 p-4 md:grid-cols-3"
    >
      <input name="sheetId" type="hidden" value={sheetId} />
      <TextInput label="Column label" name="label" placeholder="Project Owner" required />
      <label className="grid gap-1 text-sm">
        <span>Column type</span>
        <select className={selectClassName} defaultValue="text" name="kind">
          <option value="text">Text</option>
          <option value="status">Status</option>
          <option value="person">Person</option>
          <option value="timeline">Timeline</option>
          <option value="progress">Progress</option>
          <option value="health">Health</option>
        </select>
      </label>
      <div className="flex items-end">
        <Button className="w-full" type="submit">Add column</Button>
      </div>
    </form>
  );
}

function NotificationBell({ notifications }: { notifications: Notification[] }) {
  const unreadNotifications = notifications.filter(n => !n.read_at);
  const unreadCount = unreadNotifications.length;

  return (
    <Menu shadow="md" width={320} radius="md" position="bottom-end" transitionProps={{ transition: 'pop-top-right' }}>
      <Menu.Target>
        <Indicator label={unreadCount} size={16} offset={4} disabled={unreadCount === 0} color="red">
          <ActionIcon variant="light" size="lg" radius="xl" color="lime">
            <IconBell size={18} />
          </ActionIcon>
        </Indicator>
      </Menu.Target>

      <Menu.Dropdown className="border-[color:var(--border)]">
        <Menu.Label>
          <Group justify="space-between">
            <Text size="xs" fw={700}>Notifications</Text>
            {unreadCount > 0 && <Badge size="xs" variant="light" color="lime">{unreadCount} new</Badge>}
          </Group>
        </Menu.Label>

        <ScrollArea.Autosize mah={400} type="auto">
          {notifications.length > 0 ? (
            notifications.map((notif) => {
              const isUnread = !notif.read_at;
              const Icon = notif.type === 'mention' ? IconMessage : notif.type === 'assignment' ? IconUserPlus : IconBell;

              return (
                <Menu.Item 
                  key={notif.id} 
                  className={`${isUnread ? 'bg-lime-500/5' : 'opacity-60'}`}
                  onClick={() => isUnread && markNotificationAsReadAction(notif.id)}
                >
                  <Group wrap="nowrap" align="flex-start" gap="sm">
                    <ThemeIcon variant="light" color={isUnread ? "lime" : "gray"} radius="xl" size="md">
                      <Icon size={14} />
                    </ThemeIcon>
                    <div style={{ flex: 1 }}>
                      <Text size="xs" fw={isUnread ? 700 : 500}>
                        {notif.type === 'mention' 
                          ? `${(notif.data as NotificationData).mentioner || 'Someone'} mentioned you` 
                          : notif.type === 'assignment' 
                            ? 'New task assigned' 
                            : 'Update received'}
                      </Text>
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {notif.type === 'mention' ? 'Mentioned you in a comment' : 'Check your latest updates'}
                      </Text>
                      <Text size="xs" c="dimmed" mt={4} style={{ fontSize: '10px' }}>
                        {new Date(notif.created_at).toLocaleString()}
                      </Text>
                    </div>
                    {isUnread && (
                      <ActionIcon 
                        variant="subtle" 
                        size="xs" 
                        color="lime" 
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationAsReadAction(notif.id);
                        }}
                      >
                        <IconChecks size={12} />
                      </ActionIcon>
                    )}
                  </Group>
                </Menu.Item>
              );
            })
          ) : (
            <div className="py-8 text-center">
              <IconBellOff size={32} className="mx-auto mb-2 opacity-20" />
              <Text size="xs" c="dimmed">No notifications yet</Text>
            </div>
          )}
        </ScrollArea.Autosize>
      </Menu.Dropdown>
    </Menu>
  );
}

function RowDetailsContent({ 
  row, 
}: { 
  row: SheetRow; 
  users: WorkspaceSnapshot["adminUsers"];
  currentUserId: string;
}) {
  return (
    <Stack gap="xl">
      <section>
        <Text fw={600} size="sm" tt="uppercase" c="dimmed" mb="md">Row Data</Text>
        <Stack gap="sm">
          {Object.entries(row.cells).map(([key, value]) => (
            <div key={key} className="grid grid-cols-3 gap-2 py-2 border-b border-[color:var(--border)] last:border-0">
              <Text size="sm" fw={500} className="capitalize">{key}:</Text>
              <div className="col-span-2">
                <Text size="sm">{String(value)}</Text>
              </div>
            </div>
          ))}
        </Stack>
      </section>

      <Divider />

      <section>
        <Group justify="space-between" mb="md">
          <div className="flex items-center gap-2">
            <IconMessage size={18} className="text-dimmed" />
            <Text fw={600} size="sm" tt="uppercase" c="dimmed">Activity & Comments</Text>
          </div>
          <Badge variant="light" color="lime">{row.comments?.length || 0}</Badge>
        </Group>

        <ScrollArea h={350} mb="md" offsetScrollbars scrollbarSize={4}>
          <Stack gap="md" pr="md">
            {row.comments && row.comments.length > 0 ? (
              row.comments.map(comment => (
                <div key={comment.id} className="bg-[color:var(--accent)]/30 rounded-2xl p-4 transition hover:bg-[color:var(--accent)]/50">
                  <Group gap="xs" mb={8} justify="space-between">
                    <Group gap="xs">
                      <Avatar size="sm" radius="xl" color="lime" variant="light">
                        {comment.user_name[0].toUpperCase()}
                      </Avatar>
                      <div>
                        <Text size="xs" fw={700}>{comment.user_name}</Text>
                        <Text size="xs" c="dimmed">{new Date(comment.created_at).toLocaleString()}</Text>
                      </div>
                    </Group>
                    {comment.content.includes('@') && (
                      <Badge size="xs" variant="dot" color="blue">Mention</Badge>
                    )}
                  </Group>
                  <Text size="sm" className="whitespace-pre-wrap">{comment.content}</Text>
                </div>
              ))
            ) : (
              <div className="py-12 text-center opacity-40">
                <IconMessage size={40} className="mx-auto mb-2" />
                <Text size="sm">No comments yet. Start the conversation!</Text>
              </div>
            )}
          </Stack>
        </ScrollArea>

        <form action={addCommentAction}>
          <input name="rowId" type="hidden" value={row.id} />
          <Stack gap="xs">
            <Textarea
              name="content"
              placeholder="Type your message... (Use @email to mention someone)"
              minRows={3}
              maxRows={6}
              autosize
              radius="lg"
            />
            <Group justify="flex-end">
              <Button type="submit" size="sm" className="px-6">
                <IconSend size={16} className="mr-2" />
                Send
              </Button>
            </Group>
          </Stack>
        </form>
      </section>
    </Stack>
  );
}

const inputClassName =
  "w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--input)] px-3 py-2 text-sm outline-none transition focus:border-[color:var(--primary)] hover:border-[color:var(--primary)] duration-300";

const selectClassName =
  "w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--input)] px-3 py-2 text-sm outline-none transition focus:border-[color:var(--primary)] hover:border-[color:var(--primary)] duration-300";
