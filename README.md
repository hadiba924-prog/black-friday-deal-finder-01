# SaleSleuth — Black Friday Deal Finder

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hadiba924-prog/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hadiba924-prog/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday + Cyber Monday deal finder with **45 real deals** across 10 categories and 6 stores (Amazon, Best Buy, Walmart, Target, B&H Photo, Newegg). Every deal was found and price-checked on **28 Nov 2026** — product, store, sale price, usual price, discount, and the time + source where the price was read.

Each deal carries an honest verdict:

- **New low** — the lowest price ever tracked for that product (11 deals)
- **Strong deal** — a genuinely big cut on a product people want
- **Routine deal** — a real saving, but only a modest cut; buy it if you need it

## What it does

- Search by product, brand or store
- Filter by category, store, discount (20/30/40/50%+) and verdict
- Sort by biggest discount, biggest saving, price, or name
- A page for every deal (`#/deal/<id>`) with the full price breakdown and the source where the price was read
- Works on desktop and phone, fully offline — plain static files, no build step, no network requests

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` into the output directory and writes `output/dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, unchanged).

## How the deals were checked

Every price was read on 28 Nov 2026 from the retailer's own listing or from a deal roundup that names the store (The Shortcut, WIRED, CNN Underscored, Good Housekeeping, BeeBulletin, TradingView/Benzinga, Koupon, SmarterSavings, RetailShout, TrendThread, 9to5Toys, petematheson.com). Each deal card names its source and check time. “View at store” links go to the store’s own search for the exact product. Prices move fast on Black Friday — always confirm the price at checkout.

## License

MIT — see [LICENSE](LICENSE).
