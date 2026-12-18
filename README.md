# PowerGym — Sistema de gestión de gimnasio

Aplicación web full-stack para administrar un gimnasio: miembros, planes, asistencias, coaches, rutinas, inventario, ventas POS, finanzas y recordatorios. Construida con Next.js 16 + React 19 + TypeScript + Supabase (PostgreSQL, Auth y Row Level Security) bajo el Playbook de Desarrollo de Alto Nivel v2.

> El prototipo original en HTML/JS/localStorage se conserva en `legacy/` (ignorado por Git) solo como referencia local; no se publica ni contiene credenciales reales.

## Estado
- **Release `v1.1.0` (2026-12-18):** fases F0–F5 completadas — full-stack con Next.js + Supabase `powergym` (RLS por rol), todos los módulos de gestión, backups/restore con drill, rate limit en API admin, contrato OpenAPI 3.1, rollback drill en Vercel, 25 tests Vitest, 7 E2E axe, CI/CodeQL verdes y scorecard Playbook **57/60 (95,0 %, Avanzado)**.
- Repositorio: https://github.com/ecapdevilla/powergym · Producción: https://powergym-beige.vercel.app (Supabase `powergym` aplicado y expuesto; cuenta demo `demo@barberiaelcorte.com` con perfil admin y datos de ejemplo; acceso con su contraseña actual).

## Stack
- **Frontend/SSR:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS.
- **Datos y auth:** Supabase (`@supabase/supabase-js`) con esquema dedicado `powergym` y RLS por rol (`admin`, `coach`, `miembro`).
- **Calidad:** ESLint, TypeScript estricto, Vitest + Testing Library, Playwright + axe-core, CI GitHub Actions con PostgreSQL 17.
- **Despliegue:** Vercel.

## Estructura
```
app-Gym/
├── docs/                  # plan, requisitos, ADR, auditoría, operación, seguridad, privacidad
├── web/                   # aplicación Next.js
│   ├── src/app/           # layout, páginas, API routes, estilos y proxy CSP
│   ├── src/components/    # shell, vistas y modales
│   ├── src/lib/           # Supabase, tipos, datos, utilidades
│   ├── supabase/          # migraciones SQL y pruebas RLS
│   ├── scripts/           # verificación de secretos, presupuesto, producción, respaldo
│   └── tests/             # unitarias (Vitest) y E2E (Playwright)
├── legacy/                # prototipo original (ignorado por Git)
└── README.md
```

## Inicio rápido
```bash
cd web
npm ci
cp .env.local.example .env.local   # completar con Supabase (nunca commitear)
npm run dev                        # http://localhost:3000
```

Verificación antes de cerrar:
```bash
cd web
npm run verify        # lint + tipos + secretos + tests + build + presupuesto
npm run test:e2e      # Playwright + axe (local sin Chromium: PW_CHANNEL=chrome npm run test:e2e)
```

## Documentación
- `docs/PLAN_FASES.md` — fases, hitos y bitácora.
- `docs/REQUISITOS.md` — requisitos funcionales y no funcionales con evidencia.
- `docs/ADRS.md` — decisiones de arquitectura.
- `docs/AUDITORIA_PLAYBOOK.md` — evaluación Playbook v2 y brechas.
- `docs/OPERACION.md` — despliegue, monitoreo y rollback.
- `docs/SEGURIDAD.md` y `SECURITY.md` — modelo de amenazas y divulgación responsable.
- `docs/PRIVACIDAD.md` — datos personales tratados y finalidades.
- `docs/LEGACY_AUDIT.md` — diagnóstico del prototipo original migrado.
