-- 1. Refactor sheet_rows to use dynamic cells
alter table sheet_rows add column if not exists cells jsonb not null default '{}';

-- 2. Migrate existing data to cells
update sheet_rows 
set cells = jsonb_build_object(
  'title', title,
  'status', status,
  'owner', owner,
  'timeline', timeline,
  'progress', progress,
  'health', health,
  'notes', notes
)
where cells = '{}';

-- 3. We keep the old columns for now to avoid breaking existing code during transition, 
-- but we will make them nullable or eventually drop them.
-- For now, let's just make sure we can use cells.

-- 4. Create sheet_forms table
create table if not exists sheet_forms (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references sheets(id) on delete cascade,
  name text not null,
  description text,
  is_public boolean not null default false,
  fields jsonb not null default '[]', -- Array of {key: string, label: string, required: boolean}
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

-- 5. Add RLS for forms
alter table sheet_forms enable row level security;

create policy "Users can view forms for sheets they can access"
  on sheet_forms for select
  using (exists (select 1 from sheets where id = sheet_id));

create policy "Users can manage forms for sheets they can access"
  on sheet_forms for all
  using (exists (select 1 from sheets where id = sheet_id));

-- 6. Add policy for public form submission
-- We need a way to allow unauthenticated inserts into sheet_rows via a form
-- This is tricky with RLS. Usually, we'd use a service role or a specific function.
-- For simplicity in this MVP, we'll allow public inserts if the sheet_id matches a public form.

create or replace function public_insert_row(p_sheet_id uuid, p_cells jsonb)
returns uuid
language plpgsql
security definer -- runs with owner privileges
as $$
declare
  v_row_id uuid;
  v_position integer;
begin
  -- Check if there is a public form for this sheet
  if not exists (select 1 from sheet_forms where sheet_id = p_sheet_id and is_public = true) then
    raise exception 'This sheet does not accept public submissions.';
  end if;

  select coalesce(max(position), 0) + 1 into v_position from sheet_rows where sheet_id = p_sheet_id;

  insert into sheet_rows (sheet_id, position, cells, title, status, owner, timeline, health)
  values (
    p_sheet_id, 
    v_position, 
    p_cells, 
    coalesce(p_cells->>'title', 'New Submission'),
    coalesce(p_cells->>'status', 'Planned'),
    coalesce(p_cells->>'owner', 'Unassigned'),
    coalesce(p_cells->>'timeline', 'TBD'),
    coalesce(p_cells->>'health', 'Healthy')
  )
  returning id into v_row_id;

  return v_row_id;
end;
$$;
