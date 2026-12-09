-- Perfiles: también son los usuarios de la sesión simulada
create table profiles (
  id          text primary key,                -- slug para la URL: /perfiles/ana-torres
  name        text not null,
  photo_url   text,
  headline    text not null,                   -- "Desarrolladora Frontend"
  about       text not null default '',
  location    text,
  skills      text[] not null default '{}',
  experience  jsonb  not null default '[]',    -- [{role, company, start, end, description}]
  education   jsonb  not null default '[]',    -- [{degree, institution, start, end}]
  updated_at  timestamptz not null default now()
);

create table offers (
  id           uuid primary key default gen_random_uuid(),
  owner_id     text not null references profiles(id),
  title        text not null,
  company      text not null,
  location     text not null,
  modality     text not null check (modality in ('onsite', 'remote', 'hybrid')),
  summary      text not null,
  description  text not null,
  requirements text[] not null default '{}',
  status       text not null default 'open' check (status in ('open', 'withdrawn')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table applications (
  id          uuid primary key default gen_random_uuid(),
  offer_id    uuid not null references offers(id),
  user_id     text not null references profiles(id),
  message     text not null,
  file_path   text not null,     -- ruta en Supabase Storage
  file_name   text not null,
  file_size   integer not null,  -- bytes
  file_type   text not null,     -- MIME, ej. application/pdf
  created_at  timestamptz not null default now(),
  unique (offer_id, user_id)     -- impide postular dos veces a la misma oferta (req. 10)
);

create index on offers (status, created_at desc);

-- Permisos del rol anon (los proyectos nuevos de Supabase no los dan por defecto)
grant usage on schema public to anon;
grant select, insert, update, delete on profiles, offers, applications to anon;

-- RLS: la sesión es simulada, así que la base de datos no distingue usuarios.
-- Los permisos (solo el dueño edita su oferta, etc.) se validan en las Server Actions.
alter table profiles     enable row level security;
alter table offers       enable row level security;
alter table applications enable row level security;

create policy "demo_all" on profiles     for all to anon using (true) with check (true);
create policy "demo_all" on offers       for all to anon using (true) with check (true);
create policy "demo_all" on applications for all to anon using (true) with check (true);

-- Bucket privado para los archivos de las postulaciones (requisito 9)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'attachments',
  'attachments',
  false,                                   -- privado: sin enlaces públicos
  2097152,                                 -- 2 MB en bytes
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

-- Igual que con las tablas: la sesión es simulada, así que se permite al rol anon
-- y los permisos reales (solo el dueño abre su archivo) se validan en el servidor.
create policy "demo_attachments_insert" on storage.objects
  for insert to anon with check (bucket_id = 'attachments');

create policy "demo_attachments_select" on storage.objects
  for select to anon using (bucket_id = 'attachments');

create policy "demo_attachments_delete" on storage.objects
  for delete to anon using (bucket_id = 'attachments');
