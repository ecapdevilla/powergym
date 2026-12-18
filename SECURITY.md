# Política de seguridad — PowerGym

## Reporte de vulnerabilidades
Si encuentras una vulnerabilidad en PowerGym o en el repositorio, escríbeme a **estiben.capdevilla@gmail.com** con:
- descripción del problema y posible impacto,
- pasos de reproducción (sin incluir datos personales de terceros ni secretos),
- alcance afectado (URL, endpoint, commit si lo conoces).

No publiques detalles explotables ni accedas a datos de otras personas antes de la corrección. Confirmaré recepción en un máximo de 72 h y coordinaré corrección y divulgación responsable.

## Alcance
- Aplicación Next.js (`web/`) desplegada en Vercel y API routes propias (`/api/*`).
- Esquema `powergym` en Supabase (tablas, RLS, RPCs y migraciones en `web/supabase/migrations/`).
- Quedan fuera de alcance: ingeniería social, denegación de servicio volumétrica, cuentas de terceros y ataques físicos.

## Prácticas vigentes
- **Secretos:** `SUPABASE_SERVICE_ROLE_KEY` solo en servidor; `.env*` ignorado por Git; escaneo de secretos en CI y `npm run verify`.
- **Autenticación/autorización:** Supabase Auth + perfiles con rol (`admin`, `coach`, `miembro`) y RLS en todas las tablas; creación de usuarios solo para `admin` vía JWT + service role en servidor.
- **Cabeceras:** CSP con nonce por petición y `strict-dynamic` en scripts, `style-src 'self'` sin inline, `frame-ancestors 'self'`, `object-src 'none'`, HSTS de Vercel, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP`/`CORP: same-origin` y `X-Permitted-Cross-Domain-Policies: none`.
- **Resiliencia:** timeouts y reintentos seguros solo en lecturas; logs JSON sin datos personales.
- **Cadena de suministro:** CI con `npm audit --omit=dev --audit-level=high`, SBOM CycloneDX, CodeQL y Dependabot.
- **Recuperación:** backups con checksum y RPO/RTO documentados en `docs/BACKUPS_Y_RECUPERACION.md`.

## Recursos
- Modelo de amenazas y OWASP: `docs/SEGURIDAD.md`.
- Operación e incidentes: `docs/OPERACION.md`.
- Privacidad: `docs/PRIVACIDAD.md`.

## Divulgación
Se solicita divulgación coordinada hasta que exista una corrección disponible. No se ofrece recompensa económica.
