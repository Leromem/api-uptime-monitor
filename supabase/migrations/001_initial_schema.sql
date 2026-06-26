create extension if not exists "pgcrypto";

create type monitor_status as enum ('online', 'down', 'slow');
create type monitor_type as enum ('website', 'api');
create type check_result as enum ('online', 'down', 'slow');
create type incident_status as enum ('open', 'resolved');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  company_name text,
  alert_email text,
  alerts_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.monitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  url text not null,
  type monitor_type not null default 'website',
  status monitor_status not null default 'online',
  slow_threshold_ms integer not null default 2000,
  expected_status_code integer not null default 200,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.monitor_checks (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid not null references public.monitors(id) on delete cascade,
  checked_at timestamptz not null default now(),
  status_code integer,
  response_time_ms integer,
  result check_result not null,
  error_message text
);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid not null references public.monitors(id) on delete cascade,
  started_at timestamptz not null default now(),
  resolved_at timestamptz,
  status incident_status not null default 'open',
  cause text,
  alert_sent_at timestamptz,
  recovery_alert_sent_at timestamptz
);

create table public.weekly_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  uptime_percentage numeric(5, 2) not null,
  downtime_incidents integer not null,
  average_response_time_ms integer not null,
  total_downtime_minutes integer not null,
  generated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create index monitors_user_id_idx on public.monitors(user_id);
create index monitor_checks_monitor_checked_idx on public.monitor_checks(monitor_id, checked_at desc);
create index incidents_monitor_status_idx on public.incidents(monitor_id, status);
create index weekly_reports_user_week_idx on public.weekly_reports(user_id, week_start desc);

alter table public.profiles enable row level security;
alter table public.monitors enable row level security;
alter table public.monitor_checks enable row level security;
alter table public.incidents enable row level security;
alter table public.weekly_reports enable row level security;

create policy "profiles are user-owned" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "monitors are user-owned" on public.monitors
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "checks visible through owned monitors" on public.monitor_checks
  for select using (
    exists (
      select 1 from public.monitors
      where monitors.id = monitor_checks.monitor_id
      and monitors.user_id = auth.uid()
    )
  );

create policy "incidents visible through owned monitors" on public.incidents
  for select using (
    exists (
      select 1 from public.monitors
      where monitors.id = incidents.monitor_id
      and monitors.user_id = auth.uid()
    )
  );

create policy "reports are user-owned" on public.weekly_reports
  for select using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, alert_email)
  values (new.id, coalesce(new.email, ''), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
