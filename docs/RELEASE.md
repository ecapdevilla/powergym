# Release y mantenimiento — PowerGym

## Versionado
- [SemVer](https://semver.org/lang/es/): `MAJOR.MINOR.PATCH`.
- **Release actual: `v1.1.0` (2026-12-18)** — endurecimiento post-release (rate limit, OpenAPI 3.1, rollback drill, dependencias).
- Release anterior: `v1.0.0` (2026-12-18) — primera versión full-stack completa (F0–F4).
- Estado en `web/package.json`: `1.1.0`.

## Checklist de release v1.0.0
- [x] `npm run verify` ✅ (lint, tipos, secretos, 15 tests Vitest, build, presupuesto de bundle).
- [x] `npm run test:e2e` ✅ (7/7 Playwright + axe; foco en modales y módulos F2).
- [x] Job `rls` en CI ✅ con migración + `rls_isolation.sql` en PostgreSQL 17.
- [x] `npm audit --omit=dev --audit-level=high` sin altas/críticas; SBOM CycloneDX y CodeQL verdes (0 alertas).
- [x] Migración `0001` aplicada en Supabase y esquema `powergym` expuesto en PostgREST.
- [x] `npm run check:prod` ✅ y `npm run test:e2e:prod` 7/7 ✅.
- [x] Backup lógico (`npm run backup`) y drill de restore local documentado en `docs/BACKUPS_Y_RECUPERACION.md`.
- [x] Prueba real de login y smoke de las vistas F2 con Supabase real; API admin verificada (401 sin token, 201 con admin, limpieza posterior).
- [x] `CHANGELOG.md`, `docs/PLAN_FASES.md`, `docs/AUDITORIA_PLAYBOOK.md` y handoff actualizados.
- [x] Tag anotado `v1.0.0` y GitHub Release (commit de release `c5760c3`).
- [x] Rollback drill Vercel: previous `c5760c3` (`dpl_GhMLmHi6nMtpBQGG9BkNsD6RTwPa`) promovido con health/`check:prod` OK y re-promoción del release `50b80fa` (`dpl_DBBSioAddTiEJ9eCddHrKRhSEWsh`) OK.
- [x] v1.1.0: rate limit API admin, OpenAPI 3.1 + 10 tests nuevos (25 Vitest), axe-core 4.14.1 y PRs mayores de Dependabot cerrados; tag `v1.1.0` y GitHub Release.

## Rollback
- **Código:** `git revert <sha>` + push a `main` (Vercel auto-despliega), o Vercel → Deployments → Promote/Rollback.
- **Datos:** restaurar backup con aprobación humana (`docs/BACKUPS_Y_RECUPERACION.md`); migraciones expand–contract.
- **Secretos:** rotar `SUPABASE_SERVICE_ROLE_KEY` y llaves de Supabase si hay sospecha de fuga; actualizar en Vercel.

## Mantenimiento
- Revisión semanal del monitor, Dependabot y CodeQL.
- Revisión trimestral (próxima: 2027-03-18): dependencias, RLS, backups, rotación de llaves y revisión del scorecard.
- Política de parches: alta/crítica ≤ 7 días; actualizaciones mayores planificadas con ventana y pruebas.
- Responsable: Estiben Rafael Capdevilla Pacheco — estiben.capdevilla@gmail.com.
