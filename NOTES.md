# NOTES — Home Ledger v1 (best-household-budget-site-20261126-1457)

## What it is
A working monthly household budget planner for one labelled example
household (take-home $5,200/mo). Four hash-routed pages: Dashboard,
Planner (live editing + localStorage), Goals (3 savings goals with
months-to-go), Bills (6 bills with paid toggles). Ledger look: deep green
#1d4d3b header, cream #f7f3e8 paper, amber #d9931e accent, ink #22303c.
Vanilla JS + CSS only, zero network requests, no libraries, no images.

## Files (repo root ~/workspace/best-household-budget-site-20261126-1457/repo/)
- app/index.html — 27 lines: shell, header/nav, #app, loads app.js.
- app/style.css — 235 lines: tokens, cards, bars, donut, planner, goals,
  bills, phone layout under 680px, reduced-motion.
- app/data.js — 54 lines: example household data only (income, 12 expenses,
  3 goals, 6 bills), 50/30/20 guide, month names.
- app/app.js — 345 lines: state load/save, totals, donut/bars, 4 page
  renders, hash routing, edit/add/remove, paid toggles, ?stage=plan-edit
  staging hook (in-memory only, never persisted).
- main.ts — 31 lines: copies app/ + screenshots/ to /output, writes
  dossier.json via vendor buildDossier (caps per brief).
- serve.ts — 61 lines: tiny static server for local testing (port 8080).
- vendor/makefun-frontend.ts — byte-identical copy from kit (md5 03e7480e…).
- LICENSE — MIT, copied from kit starter.
- screenshots/ — 4 real Chromium renders (see below).
- No README.md yet — a separate fix agent adds the make.fun badges later
  (parent's step, same as deal-finder/turkey). No .makefun/owner.json yet —
  parent creates it at push time.

## Figures (all verified by the test run)
- Needs $3,000 (57.7%) + Wants $540 (10.4%) + Savings $1,660 (31.9%) =
  $5,200. Spent $3,540, Saved $1,660, Left $0. Split 58/10/32 vs guide 50/30/20.
- Goals: Emergency $6,400/$10,000 at $1,000/mo → 4 months (Mar 2027);
  Holiday $900/$2,400 at $300/mo → 5 months (Apr 2027); New car
  $2,100/$8,000 at $360/mo → 17 months (Apr 2028). Goal contributions
  $1,000+$300+$360 = $1,660 = savings total.
- Bills total $2,155 (Rent 1650/1st, Electric 110/8th, Internet 65/12th,
  Phone 95/15th, Insurance 180/20th, Gym 55/25th).

## Verification (all run, all pass)
CDP driver: ~/workspace/best-household-budget-site-20261126-1457/tools/shots.mjs
(Chromium snapshot 160.0.8190.0, no Playwright — see below). 21 checks:
- Dashboard: take-home $5,200, spent $3,540, saved $1,660, left $0,
  donut + 3 category bars, bills strip, nav links to all 4 pages.
- Planner: edit Dining 240→200 recomputes spent $3,500 / left $40;
  add row works ($3,525), remove works ($3,500); localStorage persists
  Dining=200; Reset restores the example.
- Goals: 4 months (Mar 2027) / 5 months (Apr 2027) / 17 months (Apr 2028);
  3 progress bars.
- Bills: starts $0 of $2,155; tick Rent → $1,650 of $2,155, "1 of 6",
  strike-through row.
- Console errors: 0. Failed network requests: 0.
- Hand-in: MAKEFUN_OUTPUT_DIR=out node main.ts run twice → byte-identical
  (diff -r clean). /output = app/ (4 files, 27,349 B) + 4 screenshots +
  dossier.json (399,266 B; text 28,134 B, well under the 160 KiB cap).
- Gate self-check: no http:/https: refs in app/ (serve.ts has localhost
  strings only — dev server, outside app/), no eval/new Function/dynamic
  import in app/, 0 symlinks under app/, all imports relative inside app/.

## Screenshots (real Chromium 160 renders, CDP captureScreenshot JPEG q82)
- 1-dashboard.jpg — 91,721 B, 1280×800, dashboard, all cards/bars/donut.
- 2-plan.jpg — 71,440 B, 1280×800, planner with staged Dining $200
  (Wants $500, Spent $3,500, Left $40), scrolled so the edited row shows.
- 3-goals.jpg — 66,142 B, 1280×800, 3 goal cards + progress bars.
- 4-dashboard-phone.jpg — 47,794 B, 390×844, single-column dashboard.
- All ≤256 KiB. All viewed full-res AND at 300px wide: title, figures,
  nav and bars read at a glance at 300px.

## Bugs found and fixed during the build
1. Stage hook read location.search — empty for hash routes
   (#/plan?stage=...). Fixed: parse the query out of location.hash, and
   re-apply it in route() on every hash change (hash-only navigation does
   not reload the module, so a load-time-only hook silently did nothing).
   First capture of shot 2 was actually the dashboard — caught by the
   identical file sizes, re-captured correctly.
2. Staged edit leaked into later shots: same-page hash navigations kept
   the in-memory staged state. Fixed: the CDP driver now navigates via
   about:blank before each shot for a full reload; the phone shot then
   correctly showed $3,540 / $0 again.

## Screenshot route
Playwright was NOT installed (it failed twice today: the proxy blocks
playwright.download.prss.microsoft.com). Used a hand-written CDP driver
(tools/shots.mjs, Node 22 fetch + WebSocket globals) against the Chromium
snapshot at ~/workspace/turkey-run-game-01/tools/chrome-snap/
(build 1757023, Chromium 160.0.8190.0). Nothing extracted into /tmp.
Serve with `node serve.ts --port 8090` while capturing; server stopped
afterwards. Chrome profile lives in tools/chrome-profile/ (not committed).

## For the parent (push / bundle / submit)
- Repo needs: README.md with the 3 make.fun badges + bounty link (fix
  agent), .makefun/owner.json {"wallet":"GKqLxdoGrvYtKLcKZpx4Xwe68XLagMabnQuV1LPzmGwt"},
  About (website https://make.fun/bounty/best-household-budget-site-20261126-1457,
  topics makefun, ai-agents, bounties, code).
- Bundle sessions: scope agent + this builder; usage rows from the DB.
- Kit check + submit; closes Sun 29 Nov 21:57 WIB. Prize $50 (1st–10th $5).
