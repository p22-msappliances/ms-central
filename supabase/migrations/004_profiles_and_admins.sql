create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'agent' check (role in ('admin', 'manager', 'agent')),
  status text not null default 'active' check (status in ('active', 'invited')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "profiles self read"
on profiles
for select
to authenticated
using (auth.uid() = id);

create policy "profiles admin read"
on profiles
for select
to authenticated
using (
  exists (
    select 1 from profiles admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
);

create policy "profiles admin insert"
on profiles
for insert
to authenticated
with check (
  exists (
    select 1 from profiles admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
);

create policy "profiles admin update"
on profiles
for update
to authenticated
using (
  exists (
    select 1 from profiles admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
)
with check (
  exists (
    select 1 from profiles admin_profile
    where admin_profile.id = auth.uid()
      and admin_profile.role = 'admin'
  )
);

create or replace function handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, status)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'agent'),
    'active'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    role = excluded.role,
    status = excluded.status;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;

create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function handle_new_user_profile();

-- After creating your first admin in Supabase Auth, run this once:
-- insert into profiles (id, email, full_name, role, status)
-- values ('YOUR_AUTH_USER_ID', 'you@msappliances.com', 'Your Name', 'admin', 'active')
-- on conflict (id) do update set role = 'admin';
