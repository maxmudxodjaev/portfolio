-- Выполните в Supabase -> SQL Editor
create table projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  title_ru text, title_en text, desc_ru text, desc_en text,
  site_url text, github_url text, bot_url text,
  tech text[] default '{}', images text[] default '{}', zip_path text
);
create table ratings (
  id bigserial primary key,
  project_id uuid references projects on delete cascade,
  stars int check (stars between 1 and 5),
  created_at timestamptz default now()
);
alter table projects enable row level security;
alter table ratings enable row level security;
create policy "public read" on projects for select using (true);
create policy "admin write" on projects for all to authenticated using (true) with check (true);
create policy "anon rate" on ratings for insert to anon, authenticated with check (stars between 1 and 5);
create policy "admin read ratings" on ratings for select to authenticated using (true);

insert into storage.buckets (id, name, public) values ('images','images',true), ('zips','zips',false);
create policy "public images" on storage.objects for select using (bucket_id = 'images');
create policy "admin files" on storage.objects for all to authenticated
  using (bucket_id in ('images','zips')) with check (bucket_id in ('images','zips'));

-- Если таблица projects уже создана, выполни только эту строку:
alter table projects add column if not exists github_url text;
