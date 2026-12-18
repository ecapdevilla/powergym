# Release y mantenimiento — PowerGym

## Versionado
- [SemVer](https://semver.org/lang/es/): `MAJOR.MINOR.PATCH`.
- Estado actual: **0.1.0** (desarrollo inicial F1, sin tag de release).
- Primer release estable objetivo: **v1.0.0** al cerrar F1–F4 con CI, deploy, backups y auditoría.

## Checklist antes de release
- [ ] `npm run verify` ✅ (lint, tipos, secretos, tests, build, presupuesto).
- [ ] `npm run test:e2e` ✅ (Playwright + axe, incluye foco en modales).
- [ ] Job `rls` en CI ✅ con migraciones + `rls_isolation.sql`.
- [ ] `npm audit --omit=dev --audit-level=high` sin altas/críticas.
- [ ] SBOM CycloneDX y CodeQL verdes (0 alertas abiertas).
- [ ] Migraciones aplicadas en Supabase y esquema `powergym` expuesto.
- [ ] `npm run check:prod` ✅ y `npm run test:e2e:prod` ✅.
- [ ] Backup lógico reciente y drill de restore documentado.
- [ ] `CHANGELOG.md`, `docs/PLAN_FASES.md`, `docs/AUDITORIA_PLAYBOOK.md` y handoff actualizados.
- [ ] Tag `vX.Y.Z` y GitHub Release.

## Rollback
- **Código:** Vercel → Deployments → Promote/Rollback al despliegue anterior, o `git revert <sha>` + push a `main`.
- **Datos:** restaurar backup con aprobación humana (`docs/BACKUPS_Y_RECUPERACION.md`); las migraciones deben ser expand–contract.
- **Secretos:** rotar `SUPABASE_SERVICE_ROLE_KEY` y tokens si hay sospecha de fuga; actualizar en Vercel.

## Mantenimiento
- Revisión semanal del monitor, Dependabot y CodeQL.
- Revisión trimestral (próxima: 2027-03-18): dependencias, RLS, backups, rotación de llaves y revisión del scorecard.
- Política de parches: alta/crítica ≤ 7 días; actualizaciones mayores planificadas con ventana y pruebas.
