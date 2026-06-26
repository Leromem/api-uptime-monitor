-- Replace this UUID with a real auth.users.id after creating a Supabase test user.
insert into public.profiles (id, email, company_name, alert_email, alerts_enabled)
values ('00000000-0000-0000-0000-000000000001', 'owner@northstar-cafe.test', 'Northstar Cafe', 'ops@northstar-cafe.test', true)
on conflict (id) do update set
  company_name = excluded.company_name,
  alert_email = excluded.alert_email,
  alerts_enabled = excluded.alerts_enabled;

insert into public.monitors (id, user_id, name, url, type, status, slow_threshold_ms, expected_status_code, enabled)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Main Website', 'https://example.com', 'website', 'online', 2000, 200, true),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Ordering API', 'https://httpstat.us/200?sleep=2100', 'api', 'slow', 2000, 200, true),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Booking Portal', 'https://httpstat.us/503', 'website', 'down', 2000, 200, true)
on conflict (id) do nothing;

insert into public.monitor_checks (monitor_id, checked_at, status_code, response_time_ms, result, error_message)
values
  ('10000000-0000-0000-0000-000000000001', now() - interval '30 minutes', 200, 420, 'online', null),
  ('10000000-0000-0000-0000-000000000001', now() - interval '20 minutes', 200, 510, 'online', null),
  ('10000000-0000-0000-0000-000000000001', now() - interval '10 minutes', 200, 455, 'online', null),
  ('10000000-0000-0000-0000-000000000002', now() - interval '30 minutes', 200, 2120, 'slow', null),
  ('10000000-0000-0000-0000-000000000002', now() - interval '20 minutes', 200, 2350, 'slow', null),
  ('10000000-0000-0000-0000-000000000003', now() - interval '30 minutes', null, null, 'down', 'Connection timed out'),
  ('10000000-0000-0000-0000-000000000003', now() - interval '20 minutes', null, null, 'down', 'Connection timed out');

insert into public.incidents (monitor_id, started_at, status, cause, alert_sent_at)
values ('10000000-0000-0000-0000-000000000003', now() - interval '30 minutes', 'open', 'Connection timed out', now() - interval '20 minutes');

insert into public.weekly_reports (
  user_id,
  week_start,
  week_end,
  uptime_percentage,
  downtime_incidents,
  average_response_time_ms,
  total_downtime_minutes
)
values
  ('00000000-0000-0000-0000-000000000001', current_date - 7, current_date - 1, 99.42, 2, 812, 58),
  ('00000000-0000-0000-0000-000000000001', current_date - 14, current_date - 8, 99.88, 1, 694, 12)
on conflict (user_id, week_start) do nothing;
