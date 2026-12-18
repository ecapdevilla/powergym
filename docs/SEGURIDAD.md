# Revisión de seguridad y modelo de amenazas — PowerGym

Revisión inicial al iniciar la migración full-stack (2026-12-18). Complementa `docs/ADRS.md`, `docs/OPERACION.md` y `SECURITY.md`.

## 1. Activos y actores
- **Activos:** datos de miembros (nombre, documento, teléfono, email, fecha de nacimiento, notas), pagos y ventas, inventario, rutinas, credenciales de acceso, tokens de servicio (`SUPABASE_SERVICE_ROLE_KEY`), disponibilidad de la app.
- **Actores:** visitante anónimo (solo login), usuario autenticado con rol `admin`, `coach` o `miembro`, atacante externo, proveedores (Supabase, Vercel).

## 2. Superficie de ataque
| Superficie | Riesgo principal | Controles previstos |
|---|---|---|
| `/` login | Fuerza bruta, enumeración de cuentas, XSS | Supabase Auth, mensajes genéricos, CSP con nonce, validación de entradas |
| Panel autenticado | Acceso cruzado entre roles, acciones no autorizadas | RLS en todas las tablas, helpers `SECURITY DEFINER` con `search_path` fijo, UI condicionada por rol |
| `/api/admin/create-user` | Escalada de privilegios, fuga de service key | JWT verificado con `getUser()`, perfil `admin` activo, service role solo servidor, validación estricta |
| RPC `registrar_venta` | Manipulación de precios/stock, carreras | Validación en BD, `is_staff()`, lectura de precios desde `productos`, transacción atómica |
| Supabase PostgREST | Exposición de esquema o datos de otros esquemas | Esquema `powergym` dedicado, RLS habilitada, `GRANT` mínimo, sin acceso `anon` |
| Cadena de suministro | Dependencias vulnerables | `npm audit`, SBOM, CodeQL, Dependabot, `npm ci` con lockfile |

## 3. Mapeo OWASP Top 10 (2021)
| Riesgo | Estado | Evidencia / mitigación |
|---|---|---|
| A01 Control de acceso roto | En diseño | RLS por rol + pruebas SQL de acceso cruzado; API admin valida JWT y rol |
| A02 Fallos criptográficos | Mitigado por plataforma | HTTPS/HSTS Vercel; contraseñas gestionadas por Supabase Auth (no se almacenan en la app) |
| A03 Inyección | En diseño | Consultas parametrizadas vía Supabase/PostgREST; sin SQL dinámico; React escapa por defecto |
| A04 Diseño inseguro | En diseño | Roles explícitos, RLS, RPC atómica, service key solo servidor; se elimina el almacenamiento local de credenciales |
| A05 Configuración incorrecta | En diseño | CSP estricta con nonce, `style-src 'self'`, `frame-ancestors`, `nosniff`, `COOP`/`CORP`, HSTS, sin `X-Powered-By` |
| A06 Componentes vulnerables | En diseño | `npm audit --omit=dev`, SBOM CycloneDX, CodeQL, Dependabot semanal |
| A07 Fallos de autenticación | En diseño | Supabase Auth; perfil activo obligatorio; sin registro público de staff; MFA según proveedor |
| A08 Integridad de datos/software | En diseño | `npm ci` con lockfile, RPC transaccional, auditoría y backups |
| A09 Logs y monitoreo | En diseño | `/api/health`, logs JSON sin PII, monitor programado y `check:prod` |
| A10 SSRF | Mitigado | Sin fetch de URLs controladas por el usuario |

## 4. Riesgos heredados del prototipo eliminados por diseño
- Contraseñas en texto plano y credenciales demo visibles → eliminadas; autenticación delegada a Supabase Auth.
- Funciones `forceCreateUsers`, `debugAuth`, `clearAllData` → no existen en la nueva app.
- Datos solo en `localStorage` → persistencia en PostgreSQL con RLS.
- `innerHTML` con datos de usuario → componentes React con escape automático.

## 5. Checklist previo a pentest
- [ ] Crear usuarios de prueba por rol en Supabase Auth y perfiles `powergym.perfiles`.
- [ ] Confirmar MFA/2FA en cuentas de Supabase, Vercel y GitHub.
- [ ] Verificar que `.env*` y `legacy/` estén ignorados por Git.
- [ ] Revisar alertas de CodeQL y Dependabot antes de la ventana.
- [ ] Ejecutar `npm run verify`, `npm run test:e2e` y `npm run test:e2e:prod`.
- [ ] Definir criterio de parada y plan de rollback (Vercel + Supabase backups).
