[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/kaiakenal93-arch/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/kaiakenal93-arch/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Home Ledger — a working monthly household budget planner

Built for the make.fun bounty [Build the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) ($50 in USDC).

Home Ledger is a working monthly budget planner for one labelled example household (take-home **$5,200/mo**). Vanilla JS + CSS only — no libraries, no images, zero network requests, fully offline.

## What it does

- **Dashboard** — overview cards (take-home $5,200, spent $3,540, saved $1,660, left $0), a 50/30/20 donut showing the household's real 58/10/32 split vs the guide, category bars, and a bills strip.
- **Planner** — every expense is editable; editing any number recomputes totals and the gauge live. Add/remove rows, localStorage persistence, Reset restores the example.
- **Goals** — 3 savings goals with progress bars and months-to-go: Emergency $6,400/$10,000 at $1,000/mo → 4 months (Mar 2027); Holiday $900/$2,400 at $300/mo → 5 months (Apr 2027); New car $2,100/$8,000 at $360/mo → 17 months (Apr 2028). Goal contributions $1,000+$300+$360 = $1,660 = the savings total.
- **Bills** — 6 bills totalling $2,155 (Rent $1,650/1st, Electric $110/8th, Internet $65/12th, Phone $95/15th, Insurance $180/20th, Gym $55/25th) with paid toggles and a running paid total.

All figures are internally coherent: Needs $3,000 (57.7%) + Wants $540 (10.4%) + Savings $1,660 (31.9%) = $5,200.

## Run it

Local play (static server, port 8080):

```
node serve.ts
```

Hand-in (writes `app/` + `screenshots/` + `dossier.json` to `/output`):

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

| File | What it is |
| --- | --- |
| `app/index.html` | Shell: header/nav, `#app`, loads `app.js` |
| `app/style.css` | Ledger look — deep green `#1d4d3b`, cream `#f7f3e8`, amber `#d9931e`, ink `#22303c`; phone layout under 680px |
| `app/data.js` | Example household data only (income, 12 expenses, 3 goals, 6 bills), 50/30/20 guide |
| `app/app.js` | State load/save, totals, donut/bars, 4 page renders, hash routing, edit/add/remove, paid toggles |
| `main.ts` | Hand-in: copies `app/` + `screenshots/`, writes `dossier.json` via the vendored make.fun library |
| `serve.ts` | Tiny static server for local testing |
| `vendor/makefun-frontend.ts` | Vendored make.fun library, byte-identical to the kit |
| `screenshots/` | 4 real Chromium renders (dashboard, planner, goals, phone dashboard) |

## Verification

21/21 functional checks pass (Chromium 160, CDP driver):

- **Dashboard:** take-home $5,200, spent $3,540, saved $1,660, left $0, donut + 3 category bars, bills strip, nav links to all 4 pages.
- **Planner:** edit Dining 240→200 recomputes spent $3,500 / left $40; add row works ($3,525), remove works ($3,500); localStorage persists Dining=200; Reset restores the example.
- **Goals:** 4 months (Mar 2027) / 5 months (Apr 2027) / 17 months (Apr 2028); 3 progress bars.
- **Bills:** starts $0 of $2,155; tick Rent → $1,650 of $2,155, "1 of 6", strike-through row.
- **Console errors: 0. Failed network requests: 0.**
- **Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice → byte-identical** (diff -r clean). `/output` = `app/` (4 files, 27,349 B) + 4 screenshots + `dossier.json` (399,266 B; text 28,134 B, well under the 160 KiB cap).
- **Gate self-check:** no `http:`/`https:` refs in `app/`, no `eval`/`new Function`/dynamic import in `app/`, 0 symlinks under `app/`, all imports relative inside `app/`.

Screenshots are real Chromium renders (JPEG, all ≤256 KiB), each viewed full-res and at 300px wide — title, figures, nav and bars read at a glance at 300px.

See [NOTES.md](NOTES.md) for the full per-file notes, bug fixes, and screenshot details.
