# Auditoría del prototipo original (`legacy/`)

Fecha: 2026-12-18. El prototipo original de PowerGym estaba compuesto por 11 páginas HTML y `shared.js` (~440 KB, ~7.400 líneas) ejecutándose por completo en el navegador con `localStorage`.

## Funcionalidades encontradas
| Módulo | Página | Funciones principales |
|---|---|---|
| Login / registro | `index.html` | Inicio de sesión, registro de miembro, creación de planes demo |
| Dashboard | `dashboard.html` | Métricas de miembros, asistencia, tareas pendientes |
| Miembros | `miembros.html` | CRUD, búsqueda, filtros, exportación, WhatsApp, registro de asistencia |
| Planes | `planes.html` | CRUD de planes y características |
| Asistencia | `asistencia.html` | Entrada/salida manual, búsqueda por teléfono/nombre, historial |
| Coaches | `coaches.html` | CRUD, especialidades, certificaciones, asignación de miembros |
| Rutinas | `rutinas.html` | CRUD, ejercicios, plantillas, asignación a miembros |
| Inventario | `inventario.html` | Productos, stock mínimo, ajustes, venta rápida |
| Ventas | `ventas.html` | POS con carrito, descuentos, recibos e historial |
| Finanzas | `finanzas.html` | Ingresos, gastos, utilidad, gráficos (Chart.js) y exportación |
| Recordatorios | `recordatorios.html` | Plantillas WhatsApp, envíos masivos/automáticos, cumpleaños e inactivos |

## Hallazgos críticos del prototipo
| # | Hallazgo | Riesgo |
|---|---|---|
| 1 | Usuarios y contraseñas en texto plano en `localStorage` (`admin@gym.com / admin123`, `coach@gym.com / coach123`) | Crítico: cualquiera con acceso al navegador lee/escribe credenciales |
| 2 | Autenticación y autorización 100 % en cliente; cualquiera puede editar `gym_current_user` o llamar funciones | Crítico: sin seguridad real ni multiusuario |
| 3 | Funciones de depuración expuestas en el login (`forceCreateUsers`, `debugAuth`, `clearAllData`) y credenciales demo visibles | Alto: borrado/creación de datos y fuga de información |
| 4 | Datos solo en el navegador: sin backend, respaldo, concurrencia ni acceso desde otros dispositivos | Alto: pérdida total de datos al limpiar el navegador |
| 5 | `innerHTML` construido con datos de usuarios y `onclick` inline | Alto: XSS almacenado y difícil de sanitizar |
| 6 | Dependencias por CDN (Tailwind Play, Font Awesome, Chart.js) sin SRI ni política CSP | Medio: cadena de suministro y disponibilidad |
| 7 | Sin pruebas, CI, control de versiones, documentación ni manejo de errores | Alto: regresiones y mantenimiento |
| 8 | Accesibilidad incompleta: modales sin foco atrapado, formularios sin asociación consistente, sin landmarks | Medio |
| 9 | `console.log` de credenciales y datos personales | Medio: fuga en consola/logs |
| 10 | Sin validación consistente de entradas ni integridad referencial | Medio: datos huérfanos e inconsistentes |

## Decisión
No se intenta parchar el prototipo. Se reconstruye como aplicación full-stack (Next.js + Supabase) manteniendo el dominio y las funcionalidades, con seguridad real, RLS, pruebas, CI y despliegue. El prototipo queda en `legacy/` (ignorado por Git) solo como referencia funcional local.
