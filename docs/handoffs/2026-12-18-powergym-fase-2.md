# Handoff — PowerGym Fase 2 (2026-12-18)

## Completado
- **Vistas F2 con carga diferida (`next/dynamic`):**
  - Asistencia: entrada/salida y registro del día.
  - Rutinas: CRUD con ejercicios, tipo, dificultad, coach y asignación.
  - Inventario: CRUD con precio/costo, stock mínimo, alerta y valor.
  - Ventas POS: carrito, miembro/cliente ocasional, método de pago, descuento, recibo y RPC atómica `registrar_venta`.
  - Finanzas: pagos de membresía, gastos, filtro mes/todo, ingresos y utilidad.
  - Recordatorios: tipos, estados, programación, enlaces WhatsApp y marcar enviado.
  - Configuración: datos del gimnasio, perfiles y creación de usuarios vía `/api/admin/create-user` (verifica JWT + perfil admin activo; service role solo servidor; valida email/password/rol).
- **Navegación:** Configuración visible solo para `admin`; Dashboard, Miembros, Planes, Coaches, Asistencia, Rutinas, Inventario, Ventas, Finanzas y Recordatorios para staff.
- **Calidad:** 15 tests Vitest, **7/7 E2E** (axe 0 violaciones en módulos F2, venta POS simulada), `verify` ✅, bundle `/` 772 KB raw / 221 KB gzip.
- **Portafolio:** PowerGym integrado como proyecto destacado en https://ecapdevilla.github.io/portafolio-ecapdevilla/ (repo `portafolio-ecapdevilla`, commit `95d3431`; verify local 0 violaciones axe, 19 proyectos).

## Estado de producción
- App: https://powergym-beige.vercel.app (Supabase `powergym` activo, RLS y datos demo).
- Cuenta demo dedicada: `powergym.demo@barberiaelcorte.com` / `PowerGym-Demo-2026!` (rol admin activo; no toca la cuenta demo de Barbería).
- El deploy de F2 y la verificación `check:prod` + `test:e2e:prod` quedan en el cierre de la iteración.

## Pendiente (F3/F4)
1. Backups/restore: `scripts/backup-supabase.mjs`, `scripts/restore-supabase.mjs` y drill local PostgreSQL 17.
2. Medición de rendimiento de campo y actualización de `docs/RENDIMIENTO.md`.
3. Release `v1.0.0` formal con tag, GitHub Release y revisión final Playbook.
4. Prueba manual con usuarios reales y pentest externo (no bloqueante).
5. Dependabot: revisar PRs abiertos y planificar actualizaciones mayores.
