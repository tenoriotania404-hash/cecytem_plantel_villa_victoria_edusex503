-- EduSex | Esquema inicial para Supabase
-- Ejecuta todo este archivo en: Supabase > SQL Editor > New query > Run.
-- IMPORTANTE:
-- 1) Este esquema crea el perfil automáticamente al registrarse una persona.
-- 2) Todas las cuentas nuevas tienen el rol "usuario".
-- 3) No existe un registro público de administradores. Para promover una cuenta,
--    usa el SQL de administración que aparece al final de este archivo.
-- 4) Nunca coloques la contraseña de la base de datos ni una secret/service_role key
--    en archivos HTML o JavaScript del navegador.

create extension if not exists pgcrypto;

-- Perfiles vinculados a Supabase Auth.
create table if not exists public.perfiles (
    id uuid primary key references auth.users(id) on delete cascade,
    nombre text,
    rol text not null default 'usuario'
        check (rol in ('usuario', 'admin')),
    created_at timestamptz not null default now()
);

-- Función segura para comprobar el rol sin provocar recursión en RLS.
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.perfiles p
        where p.id = (select auth.uid())
          and p.rol = 'admin'
    );
$$;

revoke all on function public.es_admin() from public;
grant execute on function public.es_admin() to authenticated;

-- Crear perfil automáticamente al registrarse.
create or replace function public.crear_perfil_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.perfiles (id, nombre, rol)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'nombre', ''),
        'usuario'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
after insert on auth.users
for each row execute procedure public.crear_perfil_usuario();

-- Cuestionarios y preguntas educativas.
create table if not exists public.cuestionarios (
    id uuid primary key default gen_random_uuid(),
    titulo text not null,
    descripcion text,
    activo boolean not null default true,
    created_at timestamptz not null default now()
);

create table if not exists public.preguntas (
    id uuid primary key default gen_random_uuid(),
    cuestionario_id uuid not null references public.cuestionarios(id) on delete cascade,
    pregunta text not null,
    opciones jsonb not null default '[]'::jsonb,
    respuesta_correcta integer not null check (respuesta_correcta >= 0),
    explicacion text,
    orden integer not null default 1,
    created_at timestamptz not null default now()
);

-- Intentos y resultados de cuestionarios.
create table if not exists public.intentos (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references auth.users(id) on delete cascade,
    cuestionario_id uuid not null references public.cuestionarios(id) on delete cascade,
    aciertos integer not null default 0 check (aciertos >= 0),
    total_preguntas integer not null default 0 check (total_preguntas >= 0),
    porcentaje numeric(5,2) not null default 0
        check (porcentaje >= 0 and porcentaje <= 100),
    created_at timestamptz not null default now()
);

create table if not exists public.respuestas (
    id uuid primary key default gen_random_uuid(),
    intento_id uuid not null references public.intentos(id) on delete cascade,
    pregunta_id uuid not null references public.preguntas(id) on delete cascade,
    opcion_elegida integer not null check (opcion_elegida >= 0),
    es_correcta boolean not null default false,
    created_at timestamptz not null default now(),
    unique (intento_id, pregunta_id)
);

create index if not exists idx_preguntas_cuestionario
    on public.preguntas(cuestionario_id, orden);
create index if not exists idx_intentos_usuario
    on public.intentos(usuario_id, created_at desc);
create index if not exists idx_respuestas_intento
    on public.respuestas(intento_id);

-- Activar seguridad por filas (RLS).
alter table public.perfiles enable row level security;
alter table public.cuestionarios enable row level security;
alter table public.preguntas enable row level security;
alter table public.intentos enable row level security;
alter table public.respuestas enable row level security;

-- Perfiles: cada usuario ve el suyo; administración puede ver todos.
drop policy if exists "Ver perfil propio o admin" on public.perfiles;
create policy "Ver perfil propio o admin"
on public.perfiles for select
to authenticated
using (id = (select auth.uid()) or (select public.es_admin()));

-- No se permite que el usuario cambie su propio rol desde el navegador.
-- Los cambios de rol se realizan desde SQL Editor por una persona administradora.

-- Cuestionarios activos visibles para usuarios con sesión; admin puede ver todos.
drop policy if exists "Leer cuestionarios activos o admin" on public.cuestionarios;
create policy "Leer cuestionarios activos o admin"
on public.cuestionarios for select
to authenticated
using (activo = true or (select public.es_admin()));

drop policy if exists "Admin administra cuestionarios" on public.cuestionarios;
create policy "Admin administra cuestionarios"
on public.cuestionarios for all
to authenticated
using ((select public.es_admin()))
with check ((select public.es_admin()));

-- Preguntas de cuestionarios activos; administración puede gestionar todas.
drop policy if exists "Leer preguntas de cuestionarios activos o admin" on public.preguntas;
create policy "Leer preguntas de cuestionarios activos o admin"
on public.preguntas for select
to authenticated
using (
    exists (
        select 1 from public.cuestionarios c
        where c.id = cuestionario_id and c.activo = true
    )
    or (select public.es_admin())
);

drop policy if exists "Admin administra preguntas" on public.preguntas;
create policy "Admin administra preguntas"
on public.preguntas for all
to authenticated
using ((select public.es_admin()))
with check ((select public.es_admin()));

-- Cada usuario registra y consulta únicamente sus intentos.
drop policy if exists "Leer intentos propios o admin" on public.intentos;
create policy "Leer intentos propios o admin"
on public.intentos for select
to authenticated
using (usuario_id = (select auth.uid()) or (select public.es_admin()));

drop policy if exists "Crear intentos propios" on public.intentos;
create policy "Crear intentos propios"
on public.intentos for insert
to authenticated
with check (usuario_id = (select auth.uid()));

-- No se permite modificar intentos desde el navegador. Admin puede revisar.
drop policy if exists "Admin actualiza intentos" on public.intentos;
create policy "Admin actualiza intentos"
on public.intentos for update
to authenticated
using ((select public.es_admin()))
with check ((select public.es_admin()));

-- Las respuestas se pueden leer si el intento pertenece al usuario; admin también.
drop policy if exists "Leer respuestas propias o admin" on public.respuestas;
create policy "Leer respuestas propias o admin"
on public.respuestas for select
to authenticated
using (
    exists (
        select 1 from public.intentos i
        where i.id = intento_id
          and (i.usuario_id = (select auth.uid()) or (select public.es_admin()))
    )
);

drop policy if exists "Guardar respuestas en intento propio" on public.respuestas;
create policy "Guardar respuestas en intento propio"
on public.respuestas for insert
to authenticated
with check (
    exists (
        select 1 from public.intentos i
        where i.id = intento_id and i.usuario_id = (select auth.uid())
    )
);

-- El rol "admin" se asigna manualmente desde SQL Editor, nunca desde el formulario.
-- Sustituye el correo por el de la cuenta que debe administrar EduSex y ejecuta:
--
-- update public.perfiles p
-- set rol = 'admin'
-- from auth.users u
-- where p.id = u.id
--   and u.email = 'correo-del-administrador@ejemplo.com';
--
-- Para comprobar los perfiles:
-- select id, nombre, rol, created_at from public.perfiles order by created_at desc;


-- Permisos para que la aplicación web pueda usar la API de Supabase.
-- Las políticas RLS anteriores siguen controlando qué filas puede consultar o modificar cada cuenta.
grant usage on schema public to authenticated;
grant select on public.perfiles to authenticated;
grant select, insert, update, delete on public.cuestionarios to authenticated;
grant select, insert, update, delete on public.preguntas to authenticated;
grant select, insert, update on public.intentos to authenticated;
grant select, insert on public.respuestas to authenticated;


-- ======================================================
-- EDUSEX: CORREO DE PERFILES Y CONTENIDOS ADMINISTRABLES
-- ======================================================
alter table public.perfiles add column if not exists email text;

create or replace function public.crear_perfil_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, email, rol)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', split_part(new.email, '@', 1)), new.email, 'usuario')
  on conflict (id) do update set nombre = excluded.nombre, email = excluded.email;
  return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
for each row execute procedure public.crear_perfil_usuario();

update public.perfiles p set email = u.email
from auth.users u where p.id = u.id and (p.email is null or p.email = '');

create table if not exists public.contenidos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  cuerpo text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.contenidos enable row level security;

drop policy if exists "Contenido público de EduSex" on public.contenidos;
create policy "Contenido público de EduSex" on public.contenidos
for select to anon, authenticated using (true);

drop policy if exists "Admin inserta contenidos EduSex" on public.contenidos;
create policy "Admin inserta contenidos EduSex" on public.contenidos
for insert to authenticated with check (public.es_admin());

drop policy if exists "Admin actualiza contenidos EduSex" on public.contenidos;
create policy "Admin actualiza contenidos EduSex" on public.contenidos
for update to authenticated using (public.es_admin()) with check (public.es_admin());

drop policy if exists "Admin elimina contenidos EduSex" on public.contenidos;
create policy "Admin elimina contenidos EduSex" on public.contenidos
for delete to authenticated using (public.es_admin());

grant select on public.contenidos to anon, authenticated;
grant insert, update, delete on public.contenidos to authenticated;

-- Para promover tu cuenta: regístrala primero en la web como usuario y luego
-- cambia el correo de ejemplo por el correo real y ejecuta esta consulta:
-- update public.perfiles set rol = 'admin', nombre = 'Admin'
-- where email = 'TU_CORREO_DE_ADMIN';
-- Las cuentas nuevas siempre se crean como usuario; no hay registro público de admin.
