-- 0002: a harmless query the daily keep-alive can run without logging in
create function public.ping()
returns text
language sql stable set search_path = ''
as $$ select 'ok'::text $$;

grant execute on function public.ping() to anon;
