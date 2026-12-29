-- لوحة تحكم الجبالي ديف. شغّل الملف ده مرة واحدة في Supabase > SQL Editor على مشروع جديد.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  name text not null check (length(trim(name)) between 1 and 80),
  url text not null check (url ~ '^https?://[^\s]+$'),
  kind text not null check (kind in ('store', 'business', 'landing', 'platform')),
  tint text not null default '#DCE5F2' check (tint ~ '^#[0-9A-Fa-f]{6}$'),
  sector jsonb not null check (coalesce(sector ->> 'ar', '') <> ''),
  line jsonb not null check (coalesce(line ->> 'ar', '') <> ''),
  intro jsonb not null check (coalesce(intro ->> 'ar', '') <> ''),
  points jsonb not null default '[]' check (jsonb_typeof(points) = 'array'),
  inner_caption jsonb,
  img_d text not null,
  img_m text not null,
  img_i text,
  featured boolean not null default false,
  published boolean not null default false,
  position integer not null default 0,
  updated_at timestamptz not null default now()
);
create index projects_position_idx on public.projects (position);

create table public.settings (
  id integer primary key default 1 check (id = 1),
  contact jsonb,
  changed_at timestamptz not null default now()
);
insert into public.settings (id) values (1);

-- رابط النشر سر، فمحدش يقراه غير الأدمن.
create table public.private_settings (
  id integer primary key default 1 check (id = 1),
  deploy_hook text check (deploy_hook is null or deploy_hook ~ '^https://api\.vercel\.com/v1/integrations/deploy/')
);
insert into public.private_settings (id) values (1);

-- changed_at بيتغير مع أي تعديل، ومنه اللوحة بتعرف إن فيه حاجة لسه متنشرتش.
create function public.stamp_settings() returns trigger language plpgsql set search_path = '' as $$
begin new.changed_at := now(); return new; end $$;
create trigger settings_stamp before update on public.settings for each row execute function public.stamp_settings();

create function public.mark_changed() returns trigger language plpgsql set search_path = '' as $$
begin update public.settings set changed_at = now() where id = 1; return null; end $$;
create trigger projects_changed after insert or update or delete on public.projects for each statement execute function public.mark_changed();

create function public.stamp_project() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger projects_stamp before update on public.projects for each row execute function public.stamp_project();

create function public.reorder_projects(ids uuid[]) returns void language sql set search_path = '' as $$
  update public.projects p set position = t.n from unnest(ids) with ordinality as t (id, n) where p.id = t.id;
$$;

-- الصلاحيات: الزائر يقرا المنشور بس، والأدمن بس هو اللي يعدل.
alter table public.admins enable row level security;
alter table public.projects enable row level security;
alter table public.settings enable row level security;
alter table public.private_settings enable row level security;

revoke all on public.admins, public.projects, public.settings, public.private_settings from anon, authenticated;
grant select on public.projects, public.settings to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant update on public.settings to authenticated;
grant select on public.admins to authenticated;
grant select, update on public.private_settings to authenticated;
revoke execute on function public.reorder_projects(uuid[]) from public, anon;
grant execute on function public.reorder_projects(uuid[]) to authenticated;

create policy "own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create policy "read published" on public.projects for select to anon using (published);
create policy "read published or admin" on public.projects for select to authenticated
  using (published or exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin insert" on public.projects for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin update" on public.projects for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin delete" on public.projects for delete to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));

create policy "read settings" on public.settings for select to anon, authenticated using (true);
create policy "admin update settings" on public.settings for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

create policy "admin read private" on public.private_settings for select to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin update private" on public.private_settings for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

-- صور المشاريع
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work', 'work', true, 5242880, array['image/webp', 'image/jpeg']);

create policy "admin read work images" on storage.objects for select to authenticated
  using (bucket_id = 'work' and exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin add work images" on storage.objects for insert to authenticated
  with check (bucket_id = 'work' and exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "admin delete work images" on storage.objects for delete to authenticated
  using (bucket_id = 'work' and exists (select 1 from public.admins where user_id = (select auth.uid())));
