-- Sends due reminders every minute. Run in Supabase > SQL Editor.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('planner-reminders', '* * * * *', $job$
  with due as (
    delete from public.items
    where kind = 'remind' and (value->>'at')::timestamptz <= now()
    returning user_id, value
  )
  select net.http_post(
    url := 'https://planner-wine-delta-81.vercel.app/api/notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'PASTE_YOUR_CRON_SECRET'),
    body := jsonb_build_object('sub', p.value, 'title', d.value->>'title', 'body', d.value->>'body')
  )
  from due d
  join public.items p on p.user_id = d.user_id and p.kind = 'push'
  where (d.value->>'at')::timestamptz > now() - interval '30 minutes';
$job$);
