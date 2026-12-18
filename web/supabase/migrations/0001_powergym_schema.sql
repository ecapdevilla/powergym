-- PowerGym — esquema aislado `powergym` en el proyecto Supabase compartido.
-- Aplicar en Supabase Dashboard > SQL Editor (o psql con ON_ERROR_STOP=1).
-- No toca los esquemas public, barberia, manillas ni reservas.
-- Tras aplicar: añadir `powergym` a los esquemas expuestos por PostgREST (API Settings).

create schema if not exists powergym;
revoke all on schema powergym from public;
grant usage on schema powergym to authenticated, service_role;

-- ============================================================
-- Helpers de actualización
-- ============================================================
create or replace function powergym.set_updated_at()
returns trigger
language plpgsql
set search_path = powergym, pg_temp
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

-- ============================================================
-- Tablas
-- ============================================================
create table if not exists powergym.configuracion (
  id smallint primary key default 1 check (id = 1),
  nombre_gimnasio text not null default 'PowerGym',
  direccion text not null default '',
  telefono text not null default '',
  email text not null default '',
  horario text not null default '',
  actualizado_en timestamptz not null default now()
);

insert into powergym.configuracion (id) values (1) on conflict (id) do nothing;

create table if not exists powergym.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '',
  email text not null default '',
  rol text not null default 'miembro' check (rol in ('admin', 'coach', 'miembro')),
  telefono text not null default '',
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table if not exists powergym.planes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text not null default '',
  precio numeric(12, 2) not null check (precio >= 0),
  duracion_dias int not null check (duracion_dias > 0),
  caracteristicas text[] not null default '{}',
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table if not exists powergym.coaches (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid references powergym.perfiles(id) on delete set null,
  nombre text not null,
  apellido text not null default '',
  telefono text not null default '',
  email text not null default '',
  especialidad text not null default '',
  experiencia_anios int not null default 0 check (experiencia_anios >= 0),
  certificaciones text[] not null default '{}',
  horario_inicio time,
  horario_fin time,
  dias_laborales text[] not null default '{}',
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table if not exists powergym.miembros (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid unique references powergym.perfiles(id) on delete set null,
  nombre text not null,
  apellido text not null default '',
  documento text not null default '',
  telefono text not null default '',
  email text not null default '',
  fecha_nacimiento date,
  plan_id uuid references powergym.planes(id) on delete set null,
  coach_id uuid references powergym.coaches(id) on delete set null,
  fecha_inicio date not null default current_date,
  estado text not null default 'activo' check (estado in ('activo', 'inactivo', 'suspendido')),
  notas text not null default '',
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists miembros_nombre_idx on powergym.miembros (lower(nombre), lower(apellido));
create index if not exists miembros_plan_idx on powergym.miembros (plan_id);
create index if not exists miembros_coach_idx on powergym.miembros (coach_id);

create table if not exists powergym.asistencias (
  id uuid primary key default gen_random_uuid(),
  miembro_id uuid not null references powergym.miembros(id) on delete cascade,
  fecha date not null default current_date,
  hora_entrada timestamptz not null default now(),
  hora_salida timestamptz,
  notas text not null default '',
  creado_por uuid references powergym.perfiles(id) on delete set null,
  creado_en timestamptz not null default now()
);

create index if not exists asistencias_miembro_fecha_idx on powergym.asistencias (miembro_id, fecha desc);

create table if not exists powergym.rutinas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text not null default '',
  tipo text not null default 'fuerza' check (tipo in ('fuerza', 'cardio', 'flexibilidad', 'mixta')),
  dificultad text not null default 'principiante' check (dificultad in ('principiante', 'intermedio', 'avanzado')),
  duracion_min int not null default 45 check (duracion_min > 0),
  ejercicios jsonb not null default '[]'::jsonb check (jsonb_typeof(ejercicios) = 'array'),
  asignada_a uuid references powergym.miembros(id) on delete set null,
  coach_id uuid references powergym.coaches(id) on delete set null,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists rutinas_asignada_idx on powergym.rutinas (asignada_a);

create table if not exists powergym.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  categoria text not null default 'General',
  sku text not null default '',
  precio_venta numeric(12, 2) not null check (precio_venta >= 0),
  costo numeric(12, 2) not null default 0 check (costo >= 0),
  stock int not null default 0 check (stock >= 0),
  stock_minimo int not null default 0 check (stock_minimo >= 0),
  proveedor text not null default '',
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index if not exists productos_categoria_idx on powergym.productos (categoria);

create table if not exists powergym.ventas (
  id uuid primary key default gen_random_uuid(),
  fecha timestamptz not null default now(),
  miembro_id uuid references powergym.miembros(id) on delete set null,
  cliente_nombre text not null default '',
  metodo_pago text not null check (metodo_pago in ('efectivo', 'tarjeta', 'transferencia', 'nequi', 'daviplata')),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  descuento numeric(12, 2) not null default 0 check (descuento >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  notas text not null default '',
  creado_por uuid references powergym.perfiles(id) on delete set null default auth.uid(),
  creado_en timestamptz not null default now()
);

create index if not exists ventas_fecha_idx on powergym.ventas (fecha desc);

create table if not exists powergym.venta_items (
  id uuid primary key default gen_random_uuid(),
  venta_id uuid not null references powergym.ventas(id) on delete cascade,
  producto_id uuid references powergym.productos(id) on delete set null,
  nombre_producto text not null default '',
  cantidad int not null check (cantidad > 0),
  precio_unitario numeric(12, 2) not null check (precio_unitario >= 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0)
);

create index if not exists venta_items_venta_idx on powergym.venta_items (venta_id);

create table if not exists powergym.pagos (
  id uuid primary key default gen_random_uuid(),
  miembro_id uuid not null references powergym.miembros(id) on delete cascade,
  monto numeric(12, 2) not null check (monto > 0),
  metodo_pago text not null check (metodo_pago in ('efectivo', 'tarjeta', 'transferencia', 'nequi', 'daviplata')),
  fecha timestamptz not null default now(),
  periodo_desde date,
  periodo_hasta date,
  notas text not null default '',
  creado_por uuid references powergym.perfiles(id) on delete set null default auth.uid(),
  creado_en timestamptz not null default now()
);

create index if not exists pagos_miembro_idx on powergym.pagos (miembro_id, fecha desc);

create table if not exists powergym.gastos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  categoria text not null default 'General',
  descripcion text not null,
  monto numeric(12, 2) not null check (monto > 0),
  notas text not null default '',
  creado_por uuid references powergym.perfiles(id) on delete set null default auth.uid(),
  creado_en timestamptz not null default now()
);

create index if not exists gastos_fecha_idx on powergym.gastos (fecha desc);

create table if not exists powergym.recordatorios (
  id uuid primary key default gen_random_uuid(),
  miembro_id uuid references powergym.miembros(id) on delete cascade,
  tipo text not null default 'manual' check (tipo in ('pago', 'inactividad', 'cumpleanos', 'promocion', 'manual')),
  mensaje text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'enviado', 'programado')),
  programado_para timestamptz,
  enviado_en timestamptz,
  creado_por uuid references powergym.perfiles(id) on delete set null default auth.uid(),
  creado_en timestamptz not null default now()
);

create index if not exists recordatorios_estado_idx on powergym.recordatorios (estado, programado_para);

-- Triggers actualizado_en
drop trigger if exists configuracion_updated_at on powergym.configuracion;
create trigger configuracion_updated_at before update on powergym.configuracion
  for each row execute function powergym.set_updated_at();
drop trigger if exists planes_updated_at on powergym.planes;
create trigger planes_updated_at before update on powergym.planes
  for each row execute function powergym.set_updated_at();
drop trigger if exists coaches_updated_at on powergym.coaches;
create trigger coaches_updated_at before update on powergym.coaches
  for each row execute function powergym.set_updated_at();
drop trigger if exists miembros_updated_at on powergym.miembros;
create trigger miembros_updated_at before update on powergym.miembros
  for each row execute function powergym.set_updated_at();
drop trigger if exists rutinas_updated_at on powergym.rutinas;
create trigger rutinas_updated_at before update on powergym.rutinas
  for each row execute function powergym.set_updated_at();
drop trigger if exists productos_updated_at on powergym.productos;
create trigger productos_updated_at before update on powergym.productos
  for each row execute function powergym.set_updated_at();

-- ============================================================
-- Helpers de autorización (SECURITY DEFINER, search_path fijo)
-- ============================================================
create or replace function powergym.rol_actual()
returns text
language sql
stable
security definer
set search_path = powergym, pg_temp
as $$
  select p.rol
  from powergym.perfiles p
  where p.id = auth.uid() and p.activo
$$;

create or replace function powergym.es_admin()
returns boolean
language sql
stable
security definer
set search_path = powergym, pg_temp
as $$
  select coalesce(powergym.rol_actual() = 'admin', false)
$$;

create or replace function powergym.es_staff()
returns boolean
language sql
stable
security definer
set search_path = powergym, pg_temp
as $$
  select coalesce(powergym.rol_actual() in ('admin', 'coach'), false)
$$;

create or replace function powergym.mi_miembro_id()
returns uuid
language sql
stable
security definer
set search_path = powergym, pg_temp
as $$
  select m.id
  from powergym.miembros m
  where m.perfil_id = auth.uid() and powergym.rol_actual() = 'miembro'
  limit 1
$$;

revoke all on function powergym.rol_actual() from public;
revoke all on function powergym.es_admin() from public;
revoke all on function powergym.es_staff() from public;
revoke all on function powergym.mi_miembro_id() from public;
grant execute on function powergym.rol_actual() to authenticated, service_role;
grant execute on function powergym.es_admin() to authenticated, service_role;
grant execute on function powergym.es_staff() to authenticated, service_role;
grant execute on function powergym.mi_miembro_id() to authenticated, service_role;

-- ============================================================
-- RPC de venta atómica (precios y stock validados en servidor)
-- ============================================================
create or replace function powergym.registrar_venta(
  p_items jsonb,
  p_metodo_pago text,
  p_descuento numeric default 0,
  p_miembro_id uuid default null,
  p_cliente_nombre text default '',
  p_notas text default ''
)
returns uuid
language plpgsql
security definer
set search_path = powergym, pg_temp
as $$
declare
  v_venta_id uuid;
  v_item jsonb;
  v_producto powergym.productos%rowtype;
  v_cantidad int;
  v_subtotal numeric(12, 2) := 0;
  v_total numeric(12, 2);
  v_descuento numeric(12, 2) := coalesce(p_descuento, 0);
begin
  if not powergym.es_staff() then
    raise exception 'No autorizado para registrar ventas' using errcode = '42501';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La venta debe incluir al menos un producto' using errcode = '22023';
  end if;
  if p_metodo_pago is null or p_metodo_pago not in ('efectivo', 'tarjeta', 'transferencia', 'nequi', 'daviplata') then
    raise exception 'Método de pago inválido' using errcode = '22023';
  end if;
  if v_descuento < 0 then
    raise exception 'Descuento inválido' using errcode = '22023';
  end if;
  if p_miembro_id is not null and not exists (select 1 from powergym.miembros where id = p_miembro_id) then
    raise exception 'Miembro no encontrado' using errcode = '23503';
  end if;

  insert into powergym.ventas (miembro_id, cliente_nombre, metodo_pago, subtotal, descuento, total, notas, creado_por)
  values (p_miembro_id, coalesce(p_cliente_nombre, ''), p_metodo_pago, 0, v_descuento, 0, coalesce(p_notas, ''), auth.uid())
  returning id into v_venta_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_producto := null;
    begin
      v_cantidad := (v_item ->> 'cantidad')::int;
      select * into v_producto
      from powergym.productos
      where id = (v_item ->> 'producto_id')::uuid
      for update;
    exception when others then
      raise exception 'Item de venta inválido' using errcode = '22023';
    end;
    if v_producto.id is null then
      raise exception 'Producto no encontrado' using errcode = '23503';
    end if;
    if not v_producto.activo then
      raise exception 'Producto inactivo: %', v_producto.nombre using errcode = '22023';
    end if;
    if v_cantidad is null or v_cantidad <= 0 then
      raise exception 'Cantidad inválida' using errcode = '22023';
    end if;
    if v_producto.stock < v_cantidad then
      raise exception 'Stock insuficiente para %', v_producto.nombre using errcode = 'P0001';
    end if;
    update powergym.productos
      set stock = stock - v_cantidad, actualizado_en = now()
      where id = v_producto.id;
    insert into powergym.venta_items (venta_id, producto_id, nombre_producto, cantidad, precio_unitario, subtotal)
    values (
      v_venta_id,
      v_producto.id,
      v_producto.nombre,
      v_cantidad,
      v_producto.precio_venta,
      v_producto.precio_venta * v_cantidad
    );
    v_subtotal := v_subtotal + v_producto.precio_venta * v_cantidad;
  end loop;

  if v_descuento > v_subtotal then
    raise exception 'El descuento no puede superar el subtotal' using errcode = '22023';
  end if;
  v_total := v_subtotal - v_descuento;
  update powergym.ventas set subtotal = v_subtotal, total = v_total where id = v_venta_id;
  return v_venta_id;
end;
$$;

revoke all on function powergym.registrar_venta(jsonb, text, numeric, uuid, text, text) from public;
revoke all on function powergym.registrar_venta(jsonb, text, numeric, uuid, text, text) from anon;
grant execute on function powergym.registrar_venta(jsonb, text, numeric, uuid, text, text) to authenticated, service_role;

-- ============================================================
-- RLS
-- ============================================================
alter table powergym.configuracion enable row level security;
alter table powergym.perfiles enable row level security;
alter table powergym.planes enable row level security;
alter table powergym.coaches enable row level security;
alter table powergym.miembros enable row level security;
alter table powergym.asistencias enable row level security;
alter table powergym.rutinas enable row level security;
alter table powergym.productos enable row level security;
alter table powergym.ventas enable row level security;
alter table powergym.venta_items enable row level security;
alter table powergym.pagos enable row level security;
alter table powergym.gastos enable row level security;
alter table powergym.recordatorios enable row level security;

-- configuracion: todo autenticado lee; solo admin actualiza
drop policy if exists configuracion_select on powergym.configuracion;
create policy configuracion_select on powergym.configuracion
  for select to authenticated using (powergym.rol_actual() is not null);
drop policy if exists configuracion_update on powergym.configuracion;
create policy configuracion_update on powergym.configuracion
  for update to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- perfiles: propio o admin; escritura solo admin
drop policy if exists perfiles_select on powergym.perfiles;
create policy perfiles_select on powergym.perfiles
  for select to authenticated using (id = auth.uid() or powergym.es_admin());
drop policy if exists perfiles_admin_all on powergym.perfiles;
create policy perfiles_admin_all on powergym.perfiles
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- planes: lectura autenticada; escritura admin
drop policy if exists planes_select on powergym.planes;
create policy planes_select on powergym.planes
  for select to authenticated using (powergym.rol_actual() is not null);
drop policy if exists planes_admin_write on powergym.planes;
create policy planes_admin_write on powergym.planes
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- coaches: lectura autenticada; escritura admin
drop policy if exists coaches_select on powergym.coaches;
create policy coaches_select on powergym.coaches
  for select to authenticated using (powergym.rol_actual() is not null);
drop policy if exists coaches_admin_write on powergym.coaches;
create policy coaches_admin_write on powergym.coaches
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- miembros: staff lee/gestiona; el miembro lee su propia ficha; borrar solo admin
drop policy if exists miembros_select on powergym.miembros;
create policy miembros_select on powergym.miembros
  for select to authenticated using (powergym.es_staff() or (perfil_id = auth.uid() and powergym.rol_actual() = 'miembro'));
drop policy if exists miembros_staff_insert on powergym.miembros;
create policy miembros_staff_insert on powergym.miembros
  for insert to authenticated with check (powergym.es_staff());
drop policy if exists miembros_staff_update on powergym.miembros;
create policy miembros_staff_update on powergym.miembros
  for update to authenticated using (powergym.es_staff()) with check (powergym.es_staff());
drop policy if exists miembros_admin_delete on powergym.miembros;
create policy miembros_admin_delete on powergym.miembros
  for delete to authenticated using (powergym.es_admin());

-- asistencias: staff gestiona; miembro lee las propias
drop policy if exists asistencias_select on powergym.asistencias;
create policy asistencias_select on powergym.asistencias
  for select to authenticated using (powergym.es_staff() or miembro_id = powergym.mi_miembro_id());
drop policy if exists asistencias_staff_insert on powergym.asistencias;
create policy asistencias_staff_insert on powergym.asistencias
  for insert to authenticated with check (powergym.es_staff());
drop policy if exists asistencias_staff_update on powergym.asistencias;
create policy asistencias_staff_update on powergym.asistencias
  for update to authenticated using (powergym.es_staff()) with check (powergym.es_staff());
drop policy if exists asistencias_admin_delete on powergym.asistencias;
create policy asistencias_admin_delete on powergym.asistencias
  for delete to authenticated using (powergym.es_admin());

-- rutinas: staff gestiona; miembro lee las asignadas a él
drop policy if exists rutinas_select on powergym.rutinas;
create policy rutinas_select on powergym.rutinas
  for select to authenticated using (powergym.es_staff() or asignada_a = powergym.mi_miembro_id());
drop policy if exists rutinas_staff_insert on powergym.rutinas;
create policy rutinas_staff_insert on powergym.rutinas
  for insert to authenticated with check (powergym.es_staff());
drop policy if exists rutinas_staff_update on powergym.rutinas;
create policy rutinas_staff_update on powergym.rutinas
  for update to authenticated using (powergym.es_staff()) with check (powergym.es_staff());
drop policy if exists rutinas_admin_delete on powergym.rutinas;
create policy rutinas_admin_delete on powergym.rutinas
  for delete to authenticated using (powergym.es_admin());

-- productos: staff lee; escritura admin (stock se modifica vía RPC)
drop policy if exists productos_staff_select on powergym.productos;
create policy productos_staff_select on powergym.productos
  for select to authenticated using (powergym.es_staff());
drop policy if exists productos_admin_write on powergym.productos;
create policy productos_admin_write on powergym.productos
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- ventas: staff lee todas; miembro lee las suyas; inserción solo vía RPC
drop policy if exists ventas_select on powergym.ventas;
create policy ventas_select on powergym.ventas
  for select to authenticated using (powergym.es_staff() or miembro_id = powergym.mi_miembro_id());
drop policy if exists ventas_admin_delete on powergym.ventas;
create policy ventas_admin_delete on powergym.ventas
  for delete to authenticated using (powergym.es_admin());

-- venta_items: visibles si la venta es visible
drop policy if exists venta_items_select on powergym.venta_items;
create policy venta_items_select on powergym.venta_items
  for select to authenticated using (
    powergym.es_staff()
    or exists (
      select 1 from powergym.ventas v
      where v.id = venta_items.venta_id and v.miembro_id = powergym.mi_miembro_id()
    )
  );

-- pagos: staff lee; miembro lee los suyos; escritura admin
drop policy if exists pagos_select on powergym.pagos;
create policy pagos_select on powergym.pagos
  for select to authenticated using (powergym.es_staff() or miembro_id = powergym.mi_miembro_id());
drop policy if exists pagos_admin_write on powergym.pagos;
create policy pagos_admin_write on powergym.pagos
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- gastos: solo admin
drop policy if exists gastos_admin_all on powergym.gastos;
create policy gastos_admin_all on powergym.gastos
  for all to authenticated using (powergym.es_admin()) with check (powergym.es_admin());

-- recordatorios: staff
drop policy if exists recordatorios_staff_all on powergym.recordatorios;
create policy recordatorios_staff_all on powergym.recordatorios
  for all to authenticated using (powergym.es_staff()) with check (powergym.es_staff());

-- ============================================================
-- Permisos (RLS decide; anon sin acceso al esquema)
-- ============================================================
revoke all on all tables in schema powergym from public;
revoke all on all tables in schema powergym from anon;
grant select, insert, update, delete on all tables in schema powergym to authenticated;
grant all on all tables in schema powergym to service_role;
grant usage on schema powergym to service_role;

-- ============================================================
-- Seed inicial (catálogo) — idempotente
-- ============================================================
insert into powergym.planes (id, nombre, descripcion, precio, duracion_dias, caracteristicas, activo) values
  ('11111111-1111-4111-8111-111111111101', 'Plan Diario', 'Acceso por un día', 5000, 1, array['Acceso por un día', 'Área de pesas', 'Área cardio'], true),
  ('11111111-1111-4111-8111-111111111102', 'Plan Semanal', 'Acceso 7 días', 25000, 7, array['Acceso 7 días', 'Todas las áreas', 'Lockers'], true),
  ('11111111-1111-4111-8111-111111111103', 'Plan Quincenal', 'Acceso 15 días', 45000, 15, array['Acceso 15 días', 'Todas las áreas', 'Lockers', '1 clase grupal'], true),
  ('11111111-1111-4111-8111-111111111104', 'Plan Mensual Básico', 'Acceso 30 días', 80000, 30, array['Acceso 30 días', 'Todas las áreas', 'Lockers', '2 clases grupales'], true),
  ('11111111-1111-4111-8111-111111111105', 'Plan Premium', 'Acceso ilimitado y asesoría', 120000, 30, array['Acceso ilimitado', 'Todas las áreas', 'Lockers', 'Clases grupales ilimitadas', 'Asesoría nutricional'], true)
on conflict (id) do nothing;

insert into powergym.productos (id, nombre, categoria, precio_venta, costo, stock, stock_minimo, proveedor, activo) values
  ('22222222-2222-4222-8222-222222222201', 'Proteína Whey 2kg', 'Suplementos', 120000, 80000, 15, 5, 'Suplementos S.A.', true),
  ('22222222-2222-4222-8222-222222222202', 'Creatina Monohidratada', 'Suplementos', 80000, 50000, 20, 8, 'NutriSport', true),
  ('22222222-2222-4222-8222-222222222203', 'Agua 500ml', 'Bebidas', 3000, 1500, 50, 20, 'Distribuidora Local', true),
  ('22222222-2222-4222-8222-222222222204', 'Gatorade', 'Bebidas', 5000, 3000, 30, 10, 'Distribuidora Local', true)
on conflict (id) do nothing;
