# Rendimiento y presupuesto — PowerGym

Medición de la iteración 1 (2026-12-18), build de producción Next.js 16.

## Presupuesto de JS cliente (primer render)
| Ruta | Límite raw / gzip | Medido raw / gzip | Estado |
|---|---|---|---|
| `/` (login + panel) | 850 KB / 240 KB | **760 KB / 217 KB** | OK |
| `/privacidad` | 500 KB / 150 KB | 461 KB / 139 KB | OK |
| `/_not-found` | 500 KB / 150 KB | 461 KB / 139 KB | OK |

`npm run check:budget` lee `.next/diagnostics/route-bundle-stats.json` y se ejecuta en `verify` y CI. Fuente: `web/scripts/check-budget.mjs`.

## Prácticas aplicadas
- Vistas y modales pesados se separarán con `next/dynamic` a medida que crezcan (F2).
- Sin estilos inline: CSS propio en `globals.css` (CSP `style-src 'self'`).
- Dependencias fijadas con `package-lock.json` y `npm ci`; sin CDNs de runtime (Tailwind/Font Awesome/Chart.js se eliminan del prototipo).
- `next/font` autohospeda Plus Jakarta Sans (`display: swap`).
- Medición de campo (LCP/CLS/TTFB) pendiente tras el primer despliegue en F3; se documentará aquí con datos de producción.
