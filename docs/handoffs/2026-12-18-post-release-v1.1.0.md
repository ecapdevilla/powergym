# Handoff — PowerGym v1.1.0 (2026-12-18)

## Cambios de esta iteración
- **Rate limit en `/api/admin/create-user`:** 20 solicitudes/minuto por IP+admin → HTTP 429 con `Retry-After`; almacén Upstash REST opcional (`UPSTASH_REDIS_REST_*`/`KV_REST_API_*`) y fallback en memoria por instancia.
- **Validación extraída** a `web/src/lib/validation.ts` (email lineal sin ReDoS, payload de creación, IP de cliente).
- **OpenAPI 3.1:** `docs/openapi.yaml` documenta `/api/health` y `/api/admin/create-user` (esquemas, seguridad bearer, 201/400/401/403/409/429/500).
- **Tests:** 10 tests nuevos → **25 tests Vitest** (validación, rate limit, contrato OpenAPI + health runtime) + 7 E2E.
- **Rollback drill Vercel:** `c5760c3` (`dpl_GhMLmHi6nMtpBQGG9BkNsD6RTwPa`) promovido → health `c5760c3` y `check:prod` OK; re-promoción de `50b80fa` (`dpl_DBBSioAddTiEJ9eCddHrKRhSEWsh`) → health `50b80fa` y `check:prod` OK.
- **Dependabot:** actualizado `@axe-core/playwright` a 4.14.1; cerrados PRs mayores (TypeScript 7, ESLint 10, jest-dom 8, jsdom 31) con nota de planificación; 0 PRs abiertos.
- **Scorecard Playbook v2:** **57/60 = 95,0 % (Avanzado)** (D5, D6 y D9 suben a 4).

## Evidencia local y producción
- `npm run verify` ✅ (lint, tipos, 25 tests, secretos, build, presupuesto 772/221 KB).
- `npm run test:e2e` 7/7 ✅; con axe-core 4.14.1 se detectaron y corrigieron dos nombres accesibles (`user-chip` y botones POS) en `b73eabd`.
- **CI/CodeQL:** CI `50324474897` ✅ (quality + job `rls`), CodeQL `50324474873` ✅ **0 alertas** sobre `b73eabd`.
- **Producción:** deploy `b73eabd`; `check:prod` ✅; `test:e2e:prod` 7/7 ✅.
- **Release `v1.1.0`:** tag anotado y GitHub Release sobre el commit final de documentación.

## Pendiente externo / no bloqueante (100 % verificable dentro del repo)
1. Drill de restore en un proyecto Supabase de pruebas separado (la cuenta está en el límite de proyectos free; requiere proyecto/ventana).
2. Pentest externo y revisión de accesibilidad con usuarios reales (requiere personas/externo).
3. Configurar Upstash Redis en el proyecto Vercel `powergym` para rate limit compartido multi-instancia real (el código ya lo soporta; hoy fallback memoria).
4. SLA/soporte formal y ventana planificada para actualizaciones mayores de dependencias.
