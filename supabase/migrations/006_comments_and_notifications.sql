-- 1. Create departments table to replace hardcoded modules
create table if not exists departments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  icon text not null default 'IconWallet',
  created_at timestamptz not null default now(),
  unique(workspace_id, slug)
);

-- 2. Update sheets to link to departments
alter table sheets add column if not exists department_id uuid references departments(id) on delete set null;

-- 3. Create row_comments table
create table if not exists row_comments (
  id uuid primary key default gen_random_uuid(),
  row_id uuid not null references sheet_rows(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- 4. Create notifications table
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('mention', 'assignment', 'update')),
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Seed initial departments from old modules
insert into departments (workspace_id, name, slug, description, icon)
select 
  '706f6a13-ea26-43da-bd38-798adcc8f96f', 
  'Sales Pipeline', 'sales', 'Track quotes, deals, close dates, and owner follow-ups.', 'IconWallet'
on conflict do nothing;

insert into departments (workspace_id, name, slug, description, icon)
select 
  '706f6a13-ea26-43da-bd38-798adcc8f96f', 
  'Customer Service', 'customer-service', 'Manage support requests, escalations, and warranty follow-up.', 'IconHeadset'
on conflict do nothing;

-- 6. Enable Realtime
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table row_comments;
alter publication supabase_realtime add table sheet_rows;

-- 7. Add RLS
alter table departments enable row level security;
alter table row_comments enable row level security;
alter table notifications enable row level security;

create policy "Users can view departments in their workspace"
  on departments for select using (true);

create policy "Admins can manage departments"
  on departments for all using (exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can view comments"
  on row_comments for select using (true);

create policy "Users can add comments"
  on row_comments for insert with check (auth.uid() = user_id);

create policy "Users can view their own notifications"
  on notifications for select using (auth.uid() = user_id);

create policy "Users can update their own notifications"
  on notifications for update using (auth.uid() = user_id);
