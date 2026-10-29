# WorthTheWeird — Platform overview

## What this is

WorthTheWeird is a social entertainment site where people put **hypothetical prices** on absurd situations and see what the crowd thinks those situations are worth.

- Tagline: **Ridiculous questions. Serious prices.**
- Idea: **The Internet’s Auction of Opinions**
- Money here is a **unit of opinion**, not real money. No deposits, auctions, payments, payouts, coins, or virtual currency.

The headline number on every result is **The Internet’s Price** — the **median** of answers on that lot (opening starter answers included). Average, range, and count sit beside it.

## Who it’s for

Anyone, worldwide. Guests can name prices with **no login wall**. Accounts are optional (recognition, continuity, follow).

## How to use it

1. Open the site → **Explore the absurd** (or Lot of the day on the home page). Read **Help** if you want the walkthrough.
2. Pick a lot → **name your price** (or say what it’s worth) in your currency.
3. Read your tag: your number vs The Internet’s Price, the house seats, spread, methodology.
4. **Share** (copy, story card, challenge a friend). They name theirs → duel.
5. Optional: **Sign in** (magic link) → set a **handle** → “Named by @you” on tags → **Follow** others → **Digest**.
6. Optional: add a one-line **why** on your tag.
7. Optional: **Propose a lot** (held until the desk approves at `/review`).

## Feature status

### Implemented (this build)

| Area | Features |
|------|----------|
| Core loop | Catalog lots (Name your price / What’s it worth), price form, range checks, rate limit |
| Results | Internet’s Price (median), average, range, count, weirdness line, house seats |
| Currency | Country/language hint, switcher, Frankfurter ECB rates (+ fallback table) |
| Share | Result encore (next lot + challenge paddles), same-pile strip, duel, copy, OG, story card |
| Discovery | Explore pile/order filters, Find a lot on Explore, Hot sort, Lot of the day |
| Chrome | Compact header (Explore / Propose / Help / desk), currency auto-applies, interior tagline |
| Help | `/help` — what this is, how a tag prints, two piles, hypothetical rule |
| Home board | Poster + two piles + More on the board (six lots) |
| Crowd | Propose a lot, private desk `/review`, approve/reject with opening middle |
| Trust | Methodology line, report a lot/tag, desk “seen” |
| Accounts | Magic link, optional handle, `/u/[handle]`, Named by |
| Continuity | Linked sessions; tags/proposals follow you across browsers |
| Honesty | One tag per signed-in person per lot; desk burst / identical-stamp watch |
| Social | Follow + Digest (no comments) |
| Tag interaction | Optional reason line (not comments, points, or reaction stamps) |
| Search / ship | Lot SEO metadata + JSON-LD, sitemap (lots + profiles), robots, card/account noindex, share hashtags, ship + Search Console checklist |

### Remaining / deferred

| Item | Notes |
|------|--------|
| Country band on results | Needs place stored on answers |
| Phase 5 — sponsored lots | After real usage |
| Phase 5 — owner analytics | After real usage |
| Phase 5 — careful ads | Must not look like finance |
| Comments / points / coins | Out of product unless redefined |
| Login wall | Stays out |
| Real money / virtual currency | Stays out |

**Rough count:** Phase 1–4 product areas above are **shipped** (~13 implemented rows). **~4 deferred** Phase 5 / country-band items, plus excluded social-economy ideas. The Phase 4 loop is ready for first public use.

## Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS v4 + custom “auction catalog / luggage tag” design |
| Brand pack | `brand/` (mark, icons, wordmark lockup, banner); `npm run brand:render` |
| Host | Vercel (Hobby) |
| Data | Neon Postgres when `DATABASE_URL` is set; else local `data/*.json` |
| DB client | `@neondatabase/serverless` |
| Auth | Optional magic link (Resend when `RESEND_API_KEY` set) |
| Rates | Frankfurter (ECB), daily refresh + checked-in fallback |
| Identity | Cookies: `wtw_sid` (session), `wtw_ccy` (currency), `wtw_uid` (account) |

## Related docs

| Doc | Purpose |
|-----|---------|
| `docs/PRODUCT.md` | Product rules and voice |
| `docs/PLAN.md` | Build phases and what’s done |
| `docs/DESIGN.md` | Visual system |
| `docs/SHIP.md` | Deploy / env (Neon, Resend, Vercel) |

## Quick production smoke test

Home → Explore → name a price → share/challenge → account/handle → follow/digest → optional reason → propose → `/review` with `REVIEW_SECRET` → check `/sitemap.xml`.
