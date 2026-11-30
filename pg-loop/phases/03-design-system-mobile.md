# Phase 03 — Design system v2, mobile & iPhone ready

Goal: a modern, beautiful, consistent UI that feels native on iPhone and Android.

## Tasks
- [ ] Tokens in `styles/tokens.css`: color (light + dark, semantic names: bg, surface, text, muted, accent, success, warning, danger), type scale (fluid `clamp`), spacing 4-pt, radius, elevation, motion durations/easings. Evolve the existing tokens in `public/portal.css` and DESIGN.md (brand green #1F4D3A, keep the legacy aliases working); refine, don't replace.
- [ ] Component kit (React + Tailwind or CSS modules, consistent with the repo): Button (primary/secondary/ghost/destructive, loading), IconButton, Input/MoneyInput (`inputmode="decimal"`, currency prefix, 16 px), Select, Switch, Segmented control, Card, Sheet (bottom sheet on mobile, dialog on desktop), Toast, Tabs, ProgressRing/Bar, Skeleton, EmptyState, Stat, Badge. Each with a11y names and focus states. Extend the existing `/design` living guide to show all components in both themes.
- [ ] App shell: bottom tab bar on mobile (Início, Sábado/Pagamento, Check-in, Patrimônio, Mais), sidebar on ≥ 1024 px. Safe-area insets, `100dvh`, sticky headers that respect the notch.
- [ ] PWA: valid `manifest.webmanifest` (name, short_name, icons 192/512 + maskable, theme/background colors, `display: standalone`), `apple-touch-icon` 180 px, `apple-mobile-web-app-capable`, status-bar style, iOS splash images or a solid fallback, offline fallback page via service worker (cache static assets only, never financial data).
- [ ] Theme toggle (system / light / dark) persisted per user.
- [ ] Migrate every legacy screen to the new components without changing behavior. Remove dead CSS.

## Acceptance
- Playwright screenshots at 390×844 (iPhone 14), 430×932 (iPhone Pro Max), 360×800 (Android), 1440×900: no horizontal scroll, no element under the notch or home indicator, tap targets ≥ 44 px.
- axe: zero serious/critical violations on every screen. Lighthouse PWA installable.
