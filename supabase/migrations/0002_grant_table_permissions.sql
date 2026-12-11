-- Grant table-level privileges to authenticated users.
-- Row-Level Security (RLS) policies in 0001_initial_schema.sql still restrict access to each user's own rows.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.reflections to authenticated;
