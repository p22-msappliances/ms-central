alter table if exists sheets
  add column if not exists module text
  check (module in ('sales', 'customer-service', 'ra', 'rfc', 'da'));

update sheets
set module = 'sales'
where module is null;

alter table if exists sheets
  alter column module set default 'sales';

alter table if exists sheets
  alter column module set not null;

insert into sheets (workspace_id, name, module, owner_name, last_activity_label)
select
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'Customer Care Board',
  'customer-service',
  'Lena Brooks',
  '18 minutes ago'
where not exists (
  select 1 from sheets
  where workspace_id = '706f6a13-ea26-43da-bd38-798adcc8f96f'
    and module = 'customer-service'
);

insert into sheets (workspace_id, name, module, owner_name, last_activity_label)
select
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'Return Authorization Tracker',
  'ra',
  'April Soto',
  '32 minutes ago'
where not exists (
  select 1 from sheets
  where workspace_id = '706f6a13-ea26-43da-bd38-798adcc8f96f'
    and module = 'ra'
);

insert into sheets (workspace_id, name, module, owner_name, last_activity_label)
select
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'Vendor Credit Recovery',
  'rfc',
  'Nina Carter',
  '1 hour ago'
where not exists (
  select 1 from sheets
  where workspace_id = '706f6a13-ea26-43da-bd38-798adcc8f96f'
    and module = 'rfc'
);

insert into sheets (workspace_id, name, module, owner_name, last_activity_label)
select
  '706f6a13-ea26-43da-bd38-798adcc8f96f',
  'Damage Allowance Claims',
  'da',
  'Chris Young',
  '2 hours ago'
where not exists (
  select 1 from sheets
  where workspace_id = '706f6a13-ea26-43da-bd38-798adcc8f96f'
    and module = 'da'
);
