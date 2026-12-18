-- Plantilla para habilitar un administrador en PowerGym tras aplicar la migración 0001.
-- 1) Crea el usuario en Supabase Dashboard > Authentication > Users (o con la API admin).
-- 2) Reemplaza el correo y ejecuta este SQL en el SQL Editor del proyecto compartido.
-- No guardes correos reales ni contraseñas en el repositorio.

insert into powergym.perfiles (id, nombre, email, rol, activo)
select u.id, 'Administrador', coalesce(u.email, ''), 'admin', true
from auth.users u
where u.email = 'admin@ejemplo.com'
on conflict (id) do update
  set rol = 'admin', activo = true, nombre = excluded.nombre, email = excluded.email;

-- Verificación esperada: debe devolver 1 fila con rol admin y activo true.
select id, nombre, email, rol, activo
from powergym.perfiles
where email = 'admin@ejemplo.com';
