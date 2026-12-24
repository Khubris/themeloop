# ThemeLoop

New website themes every month. One subscription, every theme.

WordPress first, HTML export included. Launch library: 3 themes
(local services, portfolio/creator, store landing), +1 monthly after launch.
AI Theme Finder, Brand Customizer, and Section & Copy Generator are
rule-based in v1 and labelled AI. Pricing hypothesis under test:
$19/mo or $149/yr (themes + updates + AI tools); free tier = 1 theme + Finder.
Backoffice is a planned +$15/mo add-on (leads/bookings, orders, analytics,
easy section editing) — not built yet; waitlist captures interest.
Agency tier with Backoffice included (multi-site) later if demand is real.

## Waitlist

`POST /api/waitlist` stores signups in a dedicated ThemeLoop store
(Upstash Redis / Vercel KV via `KV_REST_API_URL` + `KV_REST_API_TOKEN`,
or private Vercel Blob via `BLOB_READ_WRITE_TOKEN`).
Validation gate: 50 waitlist emails or 5 "would pay" answers within
14 days of publish, else the project is parked.

Planned upsells (hypothesis pricing, not built yet): done-for-you setup
$149 one-time, Care plan +$29/mo, Agency $49/mo (10 sites, Backoffice
included), logo/brand kit $79, AI credits pack $9/mo, Loop+ early access
+$10/mo (drops 30 days early), SEO/content pack +$39/mo.
Launch emphasis: setup + Backoffice + Care plan.
