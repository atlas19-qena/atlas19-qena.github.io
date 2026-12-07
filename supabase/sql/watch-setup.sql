-- The always-on watchdog, applied with the Management API (never pasted into the
-- dashboard editor: it truncates long text, which is how this was found).
--
--   POST https://api.supabase.com/v1/projects/<ref>/database/query
--   Authorization: Bearer <management token>
--   {"query": "<contents of this file>"}
--
-- What it does: enables pg_cron and pg_net, creates the run log and the config rows,
-- and schedules the five-minute call to the watch function. The config rows hold no
-- secrets in this file: the alert token is inserted separately, one short statement,
-- after this has been applied.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.watch_runs (
  id bigserial primary key,
  ran_at timestamptz not null default now(),
  ok boolean,
  assets int,
  detail text
);
alter table public.watch_runs enable row level security;
-- no policies on purpose: only the service role and definer functions touch these

create table if not exists public.watch_cfg (
  k text primary key,
  v text not null
);
alter table public.watch_cfg enable row level security;

insert into public.watch_cfg (k, v) values
  ('base', 'https://atlas19-qena.github.io'),
  ('repo', 'atlas19-qena/atlas19-qena.github.io'),
  ('fn_url', 'https://aohuvtnukfkbebyrzdol.supabase.co/functions/v1/watch')
on conflict (k) do update set v = excluded.v;

-- every five minutes, fire the watch function and keep the http request id
create or replace function public.watch_tick() returns bigint
language plpgsql security definer set search_path = public, net as $$
declare
  u text;
begin
  select v into u from public.watch_cfg where k = 'fn_url';
  if u is null then
    return null;
  end if;
  return net.http_post(
    url := u,
    headers := '{"content-type":"application/json"}'::jsonb,
    body := '{}'::jsonb
  );
end $$;

select cron.unschedule(jobid) from cron.job where jobname = 'watch-live-site';
select cron.schedule('watch-live-site', '*/5 * * * *', $$select public.watch_tick()$$);

select jobname, schedule from cron.job where jobname = 'watch-live-site';
