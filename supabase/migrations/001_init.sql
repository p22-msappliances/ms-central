create extension if not exists "pgcrypto";

create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists sheets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  owner_name text not null,
  last_activity_label text,
  created_at timestamptz not null default now()
);

create table if not exists sheet_columns (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references sheets(id) on delete cascade,
  position integer not null default 0,
  key text not null,
  label text not null,
  kind text not null check (kind in ('text', 'status', 'person', 'timeline', 'progress', 'health')),
  width integer not null default 160
);

create table if not exists sheet_rows (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references sheets(id) on delete cascade,
  position integer not null default 0,
  title text not null,
  status text not null check (status in ('On Track', 'At Risk', 'Blocked', 'Planned')),
  owner text not null,
  timeline text not null,
  progress integer not null default 0 check (progress between 0 and 100),
  health text not null check (health in ('Healthy', 'Watching', 'Escalated')),
  notes text not null default ''
);

insert into workspaces (id, name, description)
values (
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'GridForge Delivery Hub',
  'A single operational surface for roadmap execution, cross-functional delivery, and stakeholder reporting.'
)
on conflict (id) do nothing;

insert into sheets (id, workspace_id, name, owner_name, last_activity_label)
values (
  '4dd60f6d-d56f-4358-9454-57be7df0b7a8',
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'Q2 Launch Command Center',
  'Jade Park',
  '12 minutes ago'
)
on conflict (id) do nothing;

insert into sheet_columns (sheet_id, position, key, label, kind, width)
values
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 1, 'title', 'Initiative', 'text', 260),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 2, 'status', 'Status', 'status', 140),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 3, 'owner', 'Owner', 'person', 140),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 4, 'timeline', 'Timeline', 'timeline', 160),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 5, 'progress', 'Progress', 'progress', 220),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 6, 'health', 'Health', 'health', 140),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 7, 'notes', 'Notes', 'text', 280);

insert into sheet_rows (sheet_id, position, title, status, owner, timeline, progress, health, notes)
values
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 1, 'Customer migration cohort A', 'On Track', 'Avery', 'Apr 15 - Apr 29', 78, 'Healthy', 'Support scripts validated. Remaining work is communication sequencing.'),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 2, 'Partner API readiness', 'At Risk', 'Noah', 'Apr 12 - May 03', 41, 'Watching', 'Vendor token refresh endpoint is still unstable in staging.'),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 3, 'New billing controls rollout', 'On Track', 'Sophia', 'Apr 10 - Apr 24', 84, 'Healthy', 'Final legal review completed. Waiting on release train cut.'),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 4, 'Regional onboarding template', 'Planned', 'Elias', 'Apr 30 - May 10', 18, 'Healthy', 'Discovery complete. Design workshop scheduled for next Tuesday.'),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 5, 'Usage analytics backfill', 'Blocked', 'Mina', 'Apr 08 - Apr 26', 36, 'Escalated', 'Warehouse permissions need platform approval before load resumes.'),
  ('4dd60f6d-d56f-4358-9454-57be7df0b7a8', 6, 'Lifecycle email QA', 'On Track', 'Leo', 'Apr 11 - Apr 18', 67, 'Watching', 'Dark mode rendering fixed. Mobile screenshots pending final pass.');
