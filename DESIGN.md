# DESIGN.md — Bengkel Peby Motor Central

## 1. Aesthetic Point of View
- **Archetype**: Instrument — Precision Motorsport Workshop & Parts Showroom (`instrument`)
- **Domain Fit**: Motorcycle performance service bay, CVT tuning, multi-branch spare part showroom, live receipt tracking, POS cashier, and branch inventory ledger
- **Reference World**: Calibrated motorsport workshop telemetry sheet & factory parts microfiche ledger
- **Surface Polarity**: Dual intentional polarity — Matte Carbon dark showroom (`/` & `/cek-status`) + crisp Operational Light sheet (`/owner`, `/admin`, `/mekanik`, and 58/80mm thermal receipts)
- **Density**: Balanced Showroom on public routes; High-Density Operational Ledger inside internal portals

## 2. Color Tokens (90% Neutral / 10% Accent)
- `--bg-canvas`: `#101012` — Primary dark showroom canvas
- `--bg-surface`: `#16171B` — Elevated carbon panels and specification cells
- `--bg-subtle`: `#1E2026` — Hover rows and recessed input wells
- `--fg-primary`: `#F4F4F5` — Titanium primary ink (`17.29:1` AAA on `#101012`)
- `--fg-secondary`: `#B8BCC6` — Supporting prose (`10.00:1` AAA on `#101012`)
- `--fg-muted`: `#9A9FA9` — Metadata, SKUs, and timestamps (`6.74:1` AA on `#16171B`)
- `--border-hairline`: `#272A33` — 1px structural hairline dividers
- `--border-control`: `#646A76` — 1px interactive input/control borders (`3.50:1` WCAG Non-Text on `#101012`)
- `--accent`: `#E5C13B` — Single deliberate Motorsport Gold accent (`<= 10%` viewport)
- `--accent-hover`: `#CFA924` — Solid gold hover state
- `--accent-fg`: `#101012` — Foreground ink on `--accent` (`10.88:1` AAA)
- `--whatsapp`: `#147236` — Direct WhatsApp workshop CTA (`6.02:1` AA with `#FFFFFF`)
- `--portal-canvas`: `#F4F5F6` — Operational portal light canvas
- `--portal-surface`: `#FFFFFF` — Clean ledger sheets and forms
- `--portal-subtle`: `#ECEEF2` — Table headers and recessed rows
- `--portal-ink`: `#111318` — Portal primary ink
- `--portal-secondary`: `#525866` — Portal supporting text (`6.53:1` AA on `#F4F5F6`)
- `--portal-accent-ink`: `#7C5A00` — Portal gold-band ink (`5.80:1` AA on `#F4F5F6`)
- `--portal-border`: `#D8DCE3` — Portal 1px structural divider
- `--portal-border-control`: `#737A87` — Portal accessible input border

## 3. Typography & Optical Rules
- **Display Font**: `"Barlow Condensed", "Plus Jakarta Sans", system-ui, sans-serif` — `line-height: 1.04`, `letter-spacing: -0.03em`, `text-wrap: balance`
- **Body / UI Font**: `"Inter", "Plus Jakarta Sans", system-ui, sans-serif` — `max-width: 62ch` on prose, `line-height: 1.6`, `text-wrap: pretty`
- **Monospace Font**: `"JetBrains Mono", ui-monospace, monospace` — `font-variant-numeric: tabular-nums lining-nums` on all prices (Rp), stocks, receipt numbers, license plates, timestamps, and table columns

## 4. Spatial Grid & Geometry
- **Max Container**: `76rem` (`1216px`) with `clamp(1rem, 3vw, 2rem)` horizontal gutter
- **Primary Layout Motif**: `7fr / 5fr` asymmetric showroom split + numbered `1px` shared-hairline specification matrices (`gap-px`) + monochrome portal ledger tables with mobile stacked/sticky-first-column reflow
- **Corner Radius Scale**: `6px` controls, `8px` panels, crisp concentric inner radii

## 5. Motion & Affordances
- **Curve & Timing**: `cubic-bezier(0.22, 1, 0.36, 1)` — `150ms` micro-feedback, `220ms` panels
- **Interactive States**: Explicit property transitions only (`transform`, `opacity`, `background-color`, `border-color`, `color`; never `transition-all`), `translateY(1px)` active press, `2px` offset `:focus-visible` ring, `44px+` mobile touch targets, and `@media (prefers-reduced-motion: reduce)`

## 6. Anti-Patterns Specific to This Brand
- Never introduce purple/pink AI gradients, rainbow clipped text, blur orbs, or rubbery card scale bounces (`hover:scale-105+`).
- Never scatter tinted multi-color icon squares over equal `rounded-2xl shadow` card grids; separate content with `1px` hairlines and whitespace.
- Never fabricate brand counts, ratings, reviews, or metrics (`U-05`); derive every badge and KPI directly from PostgreSQL rows.
