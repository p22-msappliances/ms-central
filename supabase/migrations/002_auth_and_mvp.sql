alter table if exists workspaces
  add column if not exists owner_id uuid references auth.users(id);

alter table if exists sheets
  add column if not exists owner_id uuid references auth.users(id);

create table if not exists workspace_members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

alter table workspaces enable row level security;
alter table sheets enable row level security;
alter table sheet_columns enable row level security;
alter table sheet_rows enable row level security;
alter table workspace_members enable row level security;

create policy "mvp authenticated workspace read"
on workspaces
for select
to authenticated
using (true);

create policy "mvp authenticated workspace write"
on workspaces
for update
to authenticated
using (true)
with check (true);

create policy "mvp authenticated sheets read"
on sheets
for select
to authenticated
using (true);

create policy "mvp authenticated sheets insert"
on sheets
for insert
to authenticated
with check (true);

create policy "mvp authenticated sheets update"
on sheets
for update
to authenticated
using (true)
with check (true);

create policy "mvp authenticated columns read"
on sheet_columns
for select
to authenticated
using (true);

create policy "mvp authenticated columns insert"
on sheet_columns
for insert
to authenticated
with check (true);

create policy "mvp authenticated rows read"
on sheet_rows
for select
to authenticated
using (true);

create policy "mvp authenticated rows insert"
on sheet_rows
for insert
to authenticated
with check (true);

create policy "mvp authenticated rows update"
on sheet_rows
for update
to authenticated
using (true)
with check (true);

create policy "mvp authenticated membership read"
on workspace_members
for select
to authenticated
using (true);

create policy "mvp authenticated membership write"
on workspace_members
for insert
to authenticated
with check (true);

insert into sheets (workspace_id, name, owner_name, last_activity_label)
select
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'RevOps Stabilization',
  'Marco Chen',
  '1 hour ago'
where not exists (
  select 1
  from sheets
  where workspace_id = '706f6a13-ea26-43da-bd38-798adcc8f96f'
    and name = 'RevOps Stabilization'
);

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 1, 'title', 'Initiative', 'text', 260 from sheets
where name = 'RevOps Stabilization'
and not exists (
  select 1 from sheet_columns where sheet_id = sheets.id
);

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 2, 'status', 'Status', 'status', 140 from sheets
where name = 'RevOps Stabilization'
and exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'title')
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'status');

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 3, 'owner', 'Owner', 'person', 140 from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'owner');

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 4, 'timeline', 'Timeline', 'timeline', 160 from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'timeline');

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 5, 'progress', 'Progress', 'progress', 220 from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'progress');

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 6, 'health', 'Health', 'health', 140 from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'health');

insert into sheet_columns (sheet_id, position, key, label, kind, width)
select id, 7, 'notes', 'Notes', 'text', 280 from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_columns where sheet_id = sheets.id and key = 'notes');

insert into sheet_rows (sheet_id, position, title, status, owner, timeline, progress, health, notes)
select id, 1, 'Pipeline hygiene audit', 'On Track', 'Marco', 'Apr 16 - Apr 22', 63, 'Healthy', 'Stage naming normalization is complete.' from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_rows where sheet_id = sheets.id);

insert into sheet_rows (sheet_id, position, title, status, owner, timeline, progress, health, notes)
select id, 2, 'Lead routing fallback', 'At Risk', 'Priya', 'Apr 14 - Apr 19', 44, 'Watching', 'Fallback queue still lacks regional ownership.' from sheets
where name = 'RevOps Stabilization'
and not exists (select 1 from sheet_rows where sheet_id = sheets.id and position = 2);
