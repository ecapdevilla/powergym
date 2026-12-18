-- Pruebas de autorización/RLS de PowerGym (PostgreSQL 17 local/CI).
-- Requiere: local_auth_stub.sql + migraciones aplicadas. Ejecutar con ON_ERROR_STOP=1.

begin;

-- ============================================================
-- Semilla de prueba (como postgres, bypassa RLS)
-- ============================================================
insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'admin@powergym.test'),
  ('10000000-0000-4000-8000-000000000002', 'coach@powergym.test'),
  ('10000000-0000-4000-8000-000000000003', 'miembro@powergym.test'),
  ('10000000-0000-4000-8000-000000000004', 'miembro2@powergym.test'),
  ('10000000-0000-4000-8000-000000000005', 'inactivo@powergym.test'),
  ('10000000-0000-4000-8000-000000000006', 'sinperfil@powergym.test')
on conflict (id) do nothing;

insert into powergym.perfiles (id, nombre, email, rol, activo) values
  ('10000000-0000-4000-8000-000000000001', 'Admin', 'admin@powergym.test', 'admin', true),
  ('10000000-0000-4000-8000-000000000002', 'Coach', 'coach@powergym.test', 'coach', true),
  ('10000000-0000-4000-8000-000000000003', 'Miembro Uno', 'miembro@powergym.test', 'miembro', true),
  ('10000000-0000-4000-8000-000000000004', 'Miembro Dos', 'miembro2@powergym.test', 'miembro', true),
  ('10000000-0000-4000-8000-000000000005', 'Admin Inactivo', 'inactivo@powergym.test', 'admin', false)
on conflict (id) do update set rol = excluded.rol, activo = excluded.activo;

insert into powergym.planes (id, nombre, precio, duracion_dias) values
  ('30000000-0000-4000-8000-000000000001', 'Plan Test Básico', 50000, 30),
  ('30000000-0000-4000-8000-000000000002', 'Plan Test Premium', 90000, 30)
on conflict (id) do nothing;

insert into powergym.coaches (id, nombre, apellido, email, especialidad) values
  ('40000000-0000-4000-8000-000000000001', 'Coach', 'Test', 'coach@powergym.test', 'Fuerza')
on conflict (id) do nothing;

insert into powergym.miembros (id, perfil_id, nombre, apellido, plan_id, coach_id, estado) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'Miembro', 'Uno', '30000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'activo'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'Miembro', 'Dos', '30000000-0000-4000-8000-000000000002', null, 'activo'),
  ('20000000-0000-4000-8000-000000000003', null, 'Miembro', 'Tres', '30000000-0000-4000-8000-000000000001', null, 'activo')
on conflict (id) do nothing;

insert into powergym.asistencias (id, miembro_id, fecha) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', current_date),
  ('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', current_date)
on conflict (id) do nothing;

insert into powergym.rutinas (id, nombre, asignada_a) values
  ('51000000-0000-4000-8000-000000000001', 'Rutina Uno', '20000000-0000-4000-8000-000000000001'),
  ('51000000-0000-4000-8000-000000000002', 'Rutina Dos', '20000000-0000-4000-8000-000000000002')
on conflict (id) do nothing;

insert into powergym.productos (id, nombre, precio_venta, costo, stock, stock_minimo) values
  ('70000000-0000-4000-8000-000000000001', 'Producto Test 1', 5000, 2000, 10, 2),
  ('70000000-0000-4000-8000-000000000002', 'Producto Test 2', 8000, 3000, 2, 5)
on conflict (id) do nothing;

insert into powergym.ventas (id, miembro_id, metodo_pago, subtotal, descuento, total) values
  ('60000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'efectivo', 5000, 0, 5000),
  ('60000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'tarjeta', 8000, 0, 8000)
on conflict (id) do nothing;

insert into powergym.venta_items (id, venta_id, producto_id, nombre_producto, cantidad, precio_unitario, subtotal) values
  ('61000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000001', 'Producto Test 1', 1, 5000, 5000),
  ('61000000-0000-4000-8000-000000000002', '60000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000002', 'Producto Test 2', 1, 8000, 8000)
on conflict (id) do nothing;

insert into powergym.pagos (id, miembro_id, monto, metodo_pago) values
  ('62000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 50000, 'efectivo'),
  ('62000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 90000, 'transferencia')
on conflict (id) do nothing;

insert into powergym.gastos (id, descripcion, monto) values
  ('63000000-0000-4000-8000-000000000001', 'Gasto Test', 20000)
on conflict (id) do nothing;

insert into powergym.recordatorios (id, miembro_id, mensaje) values
  ('64000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Recordatorio Test')
on conflict (id) do nothing;

-- ============================================================
-- ADMIN: ve y gestiona todo
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 3 then raise exception 'admin debería ver 3 miembros (vio %)', n; end if;
  select count(*) into n from powergym.gastos;
  if n <> 1 then raise exception 'admin debería ver 1 gasto (vio %)', n; end if;
  select count(*) into n from powergym.perfiles;
  if n <> 5 then raise exception 'admin debería ver 5 perfiles (vio %)', n; end if;
  select count(*) into n from powergym.planes;
  if n <> 7 then raise exception 'admin debería ver 7 planes (5 seed + 2 de prueba, vio %)', n; end if;
end $$;

insert into powergym.planes (nombre, precio, duracion_dias) values ('Plan Temporal Admin', 1000, 1);
update powergym.configuracion set nombre_gimnasio = 'PowerGym Test' where id = 1;
do $$
begin
  if (select nombre_gimnasio from powergym.configuracion where id = 1) <> 'PowerGym Test' then
    raise exception 'admin no pudo actualizar la configuración';
  end if;
end $$;
reset role;

-- ============================================================
-- COACH: gestiona operación, no planes ni configuración
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 3 then raise exception 'coach debería ver 3 miembros (vio %)', n; end if;
  select count(*) into n from powergym.gastos;
  if n <> 0 then raise exception 'coach no debería ver gastos (vio %)', n; end if;
  select count(*) into n from powergym.perfiles;
  if n <> 1 then raise exception 'coach solo debería ver su perfil (vio %)', n; end if;
end $$;

insert into powergym.miembros (nombre, apellido) values ('Miembro', 'Creado por Coach');

do $$
begin
  begin
    insert into powergym.planes (nombre, precio, duracion_dias) values ('Plan No Permitido', 1000, 1);
    raise exception 'coach pudo insertar un plan';
  exception when insufficient_privilege then null;
  end;
end $$;

update powergym.configuracion set nombre_gimnasio = 'Hackeado' where id = 1;
do $$
begin
  if (select nombre_gimnasio from powergym.configuracion where id = 1) = 'Hackeado' then
    raise exception 'coach pudo actualizar la configuración';
  end if;
end $$;
reset role;

-- ============================================================
-- MIEMBRO: solo sus propios datos
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 1 then raise exception 'miembro debería ver 1 miembro (vio %)', n; end if;
  if (select id from powergym.miembros limit 1) <> '20000000-0000-4000-8000-000000000001' then
    raise exception 'miembro vio una ficha ajena';
  end if;
  select count(*) into n from powergym.asistencias;
  if n <> 1 then raise exception 'miembro debería ver 1 asistencia (vio %)', n; end if;
  select count(*) into n from powergym.rutinas;
  if n <> 1 then raise exception 'miembro debería ver 1 rutina (vio %)', n; end if;
  select count(*) into n from powergym.pagos;
  if n <> 1 then raise exception 'miembro debería ver 1 pago (vio %)', n; end if;
  select count(*) into n from powergym.ventas;
  if n <> 1 then raise exception 'miembro debería ver 1 venta (vio %)', n; end if;
  select count(*) into n from powergym.venta_items;
  if n <> 1 then raise exception 'miembro debería ver 1 item de venta (vio %)', n; end if;
  select count(*) into n from powergym.gastos;
  if n <> 0 then raise exception 'miembro no debería ver gastos (vio %)', n; end if;
  select count(*) into n from powergym.recordatorios;
  if n <> 0 then raise exception 'miembro no debería ver recordatorios (vio %)', n; end if;
  select count(*) into n from powergym.productos;
  if n <> 0 then raise exception 'miembro no debería ver productos (vio %)', n; end if;
  select count(*) into n from powergym.perfiles;
  if n <> 1 then raise exception 'miembro solo debería ver su perfil (vio %)', n; end if;
  select count(*) into n from powergym.configuracion;
  if n <> 1 then raise exception 'miembro debería leer la configuración (vio %)', n; end if;
end $$;

update powergym.miembros set nombre = 'Hackeado' where id = '20000000-0000-4000-8000-000000000001';
do $$
begin
  if exists (select 1 from powergym.miembros where nombre = 'Hackeado') then
    raise exception 'miembro pudo actualizar su propia ficha';
  end if;
end $$;

do $$
begin
  begin
    insert into powergym.asistencias (miembro_id) values ('20000000-0000-4000-8000-000000000001');
    raise exception 'miembro pudo insertar una asistencia';
  exception when insufficient_privilege then null;
  end;
end $$;

do $$
begin
  begin
    perform powergym.registrar_venta('[{"producto_id":"70000000-0000-4000-8000-000000000001","cantidad":1}]'::jsonb, 'efectivo');
    raise exception 'miembro pudo registrar una venta';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- ============================================================
-- SEGUNDO MIEMBRO: no ve datos del primero
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 1 then raise exception 'miembro2 debería ver 1 miembro (vio %)', n; end if;
  if (select id from powergym.miembros limit 1) <> '20000000-0000-4000-8000-000000000002' then
    raise exception 'miembro2 vio una ficha ajena';
  end if;
  select count(*) into n from powergym.ventas;
  if n <> 1 then raise exception 'miembro2 debería ver 1 venta (vio %)', n; end if;
  if (select id from powergym.ventas limit 1) <> '60000000-0000-4000-8000-000000000002' then
    raise exception 'miembro2 vio una venta ajena';
  end if;
  select count(*) into n from powergym.asistencias;
  if n <> 1 then raise exception 'miembro2 debería ver 1 asistencia (vio %)', n; end if;
end $$;
reset role;

-- ============================================================
-- RPC registrar_venta: atómica y con validación de stock
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
set local role authenticated;

do $$
declare
  v_id uuid;
  v_total numeric;
  v_stock int;
  v_ventas int;
begin
  select stock into v_stock from powergym.productos where id = '70000000-0000-4000-8000-000000000001';
  if v_stock <> 10 then raise exception 'stock inicial esperado 10, obtenido %', v_stock; end if;

  v_id := powergym.registrar_venta('[{"producto_id":"70000000-0000-4000-8000-000000000001","cantidad":3}]'::jsonb, 'efectivo', 1000);
  if v_id is null then raise exception 'la RPC no devolvió el id de venta'; end if;

  select total into v_total from powergym.ventas where id = v_id;
  if v_total <> 14000 then raise exception 'total esperado 14000, obtenido %', v_total; end if;
  select stock into v_stock from powergym.productos where id = '70000000-0000-4000-8000-000000000001';
  if v_stock <> 7 then raise exception 'stock esperado 7 tras la venta, obtenido %', v_stock; end if;

  select count(*) into v_ventas from powergym.ventas;
  begin
    perform powergym.registrar_venta('[{"producto_id":"70000000-0000-4000-8000-000000000001","cantidad":999}]'::jsonb, 'efectivo');
    raise exception 'venta con stock insuficiente permitida' using errcode = 'P0002';
  exception when sqlstate 'P0001' then null;
  end;

  select stock into v_stock from powergym.productos where id = '70000000-0000-4000-8000-000000000001';
  if v_stock <> 7 then raise exception 'el stock cambió tras una venta fallida (%)', v_stock; end if;
  if (select count(*) from powergym.ventas) <> v_ventas then
    raise exception 'una venta fallida dejó una fila en ventas';
  end if;

  begin
    perform powergym.registrar_venta('[{"producto_id":"70000000-0000-4000-8000-000000000001","cantidad":1}]'::jsonb, 'efectivo', 999999);
    raise exception 'descuento mayor al subtotal permitido' using errcode = 'P0002';
  exception when sqlstate '22023' then null;
  end;
end $$;
reset role;

-- ============================================================
-- ADMIN INACTIVO: sin acceso
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 0 then raise exception 'admin inactivo no debería ver miembros (vio %)', n; end if;
  select count(*) into n from powergym.gastos;
  if n <> 0 then raise exception 'admin inactivo no debería ver gastos (vio %)', n; end if;
  select count(*) into n from powergym.planes;
  if n <> 0 then raise exception 'admin inactivo no debería ver planes (vio %)', n; end if;
  select count(*) into n from powergym.configuracion;
  if n <> 0 then raise exception 'admin inactivo no debería ver configuración (vio %)', n; end if;
  select count(*) into n from powergym.perfiles;
  if n <> 1 then raise exception 'admin inactivo solo debería verse a sí mismo (vio %)', n; end if;
end $$;

update powergym.configuracion set nombre_gimnasio = 'Inactivo Hack' where id = 1;
reset role;
do $$
begin
  if (select nombre_gimnasio from powergym.configuracion where id = 1) = 'Inactivo Hack' then
    raise exception 'admin inactivo pudo actualizar la configuración';
  end if;
end $$;

-- ============================================================
-- USUARIO SIN PERFIL y ANON: sin acceso
-- ============================================================
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000006', true);
set local role authenticated;

do $$
declare n int;
begin
  select count(*) into n from powergym.miembros;
  if n <> 0 then raise exception 'sin perfil no debería ver miembros (vio %)', n; end if;
  select count(*) into n from powergym.planes;
  if n <> 0 then raise exception 'sin perfil no debería ver planes (vio %)', n; end if;
  select count(*) into n from powergym.configuracion;
  if n <> 0 then raise exception 'sin perfil no debería ver configuración (vio %)', n; end if;
  select count(*) into n from powergym.perfiles;
  if n <> 0 then raise exception 'sin perfil no debería ver perfiles (vio %)', n; end if;
end $$;
reset role;

set local role anon;
do $$
begin
  begin
    perform 1 from powergym.planes;
    raise exception 'anon pudo leer planes' using errcode = 'P0002';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

rollback;

select 'RLS PowerGym OK' as resultado;
