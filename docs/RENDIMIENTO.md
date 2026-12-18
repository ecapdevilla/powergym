# Rendimiento y presupuesto — PowerGym

Medición de la iteración de release v1.0.0 (2026-12-18), build de producción Next.js 16 y medición en producción con Chrome real.

## Presupuesto de JS cliente (primer render)
| Ruta | Límite raw / gzip | Medido raw / gzip | Estado |
|---|---|---|---|
| `/` (login + panel) | 850 KB / 240 KB | **772 KB / 221 KB** | OK |
| `/privacidad` | 500 KB / 150 KB | 461 KB / 139 KB | OK |
| `/_not-found` | 500 KB / 150 KB | 461 KB / 139 KB | OK |

`npm run check:budget` lee `.next/diagnostics/route-bundle-stats.json` y se ejecuta en `verify` y CI. Fuente: `web/scripts/check-budget.mjs`. Las vistas F2 se cargan con `next/dynamic` al abrir cada módulo.

## Medición de campo en producción (2026-12-18)
Navegador Chrome real con Playwright/PerformanceObserver contra https://powergym-beige.vercel.app (red residencial, una medición representativa):

| Ruta | TTFB | FCP | LCP | CLS |
|---|---:|---:|---:|---:|
| `/` login | 286 ms | 880 ms | 1048 ms | 0 |
| `/privacidad` | 451 ms | 940 ms | 940 ms | 0 |
| Dashboard autenticado | 465 ms | 928 ms | 1360 ms | 0,0045 |

Objetivos: LCP ≤ 2,5 s y CLS ≤ 0,1 (Core Web Vitals). Todos los valores medidos cumplen con margen amplio.

## Prácticas aplicadas
- Vistas F2 cargadas con `next/dynamic`; sin librerías pesadas en el bundle inicial.
- Sin estilos inline: CSS propio en `globals.css` (CSP `style-src 'self'`).
- Dependencias fijadas con `package-lock.json` y `npm ci`; sin CDNs en runtime (Tailwind/Font Awesome/Chart.js del prototipo eliminados).
- `next/font` autohospeda Plus Jakarta Sans (`display: swap`).
- Imágenes remotas restringidas a `**.supabase.co` en `next.config.mjs`.
