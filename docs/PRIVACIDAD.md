# Privacidad y protección de datos — PowerGym

Fecha: 2026-12-18.

## Datos tratados
| Categoría | Datos | Finalidad |
|---|---|---|
| Identificación y contacto | Nombre, apellido, teléfono, email, fecha de nacimiento | Gestión de miembros y comunicación |
| Membresía | Plan, fecha de inicio, estado, pagos | Control de acceso y cobro |
| Operación | Asistencias, rutinas asignadas, ventas, gastos | Prestación del servicio y administración |
| Seguridad | Correo de acceso, rol, registros de sesión de Supabase Auth | Autenticación y autorización |
| Salud/deporte | Notas y rutinas de entrenamiento | Seguimiento deportivo solicitado por el miembro |

## Finalidad y base
Los datos se usan para administrar la membresía y el servicio del gimnasio, registrar pagos/ventas y gestionar el entrenamiento. La base es la relación comercial y el consentimiento del usuario al registrarse. No se venden ni ceden datos a terceros ajenos a la operación.

## Proveedores
- **Supabase:** base de datos PostgreSQL, autenticación y API (proyecto compartido con esquema dedicado `powergym`).
- **Vercel:** alojamiento de la aplicación y logs de ejecución.

## Seguridad
- Autenticación gestionada por Supabase Auth; la aplicación no almacena contraseñas.
- Row Level Security por rol e identidad; `admin`, `coach` y `miembro` solo acceden a lo permitido.
- La service role key nunca se expone al navegador.
- Logs sin datos personales ni secretos.

## Conservación y derechos
Los datos se conservan mientras dure la relación comercial o sean necesarios para fines contables/legales. El miembro puede solicitar acceso, actualización, corrección o eliminación a través del gimnasio. Se recomienda exportar/eliminar datos de miembros inactivos según la política interna del gimnasio.

## Contacto
Responsable: Estiben Rafael Capdevilla Pacheco — estiben.capdevilla@gmail.com.
