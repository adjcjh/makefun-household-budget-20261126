# Juniper Ledger — household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/adjcjh/makefun-household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/adjcjh/makefun-household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Entry for the make.fun bounty
["Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457)
($50 over 10 places; deadline 2026-11-29T14:57:00Z).

## The site

A complete household budget site for the fictional Marin household
(six months, 110 transactions): overview dashboard, searchable
transactions, category budgets, bills and subscriptions, savings
goals and monthly reports. Every total is computed live from the
transaction ledger, so the figures always add up — category sums
match the spending total, and adding a transaction updates the
dashboard, budgets and reports at once.

- Hand-written SVG charts (grouped bars, trend lines, donut,
  horizontal bars, progress rings) with hover and keyboard-focus
  tooltips.
- Transaction search, month/category/type filters, sorting, CSV
  export of the current view, and an add-transaction form.
- Editable budget limits, paid toggles for bills, goal
  contributions, hash-routed sections, responsive phone layout,
  accessible labels. No network requests, no libraries.

## Run it

Serve `app/` with any static server, or:

```
node serve.ts   # then open http://localhost:8080
```

Hand the entry in the way the grader does:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site (index.html, style.css, data.js, charts.js,
  views.js, main.js)
- `screenshots/` — browser renders of the site (desktop and phone)
- `main.ts` — copies app/ and screenshots/ to /output and writes
  dossier.json with the vendored make.fun library
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

MIT licensed. Built for the make.fun bounty above.
