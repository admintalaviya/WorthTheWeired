# Build plan

WorthTheWeird ships in phases. Each phase has to feel finished. Features, statistics, moderation, and payments do not sneak forward early. Brand, voice, and the hypothetical-money rule apply to every phase. The visual bar is `docs/DESIGN.md`.

## Phase 1 — the loop

A visitor can understand the place, pick a ridiculous question, name a hypothetical price, and see a result worth sharing.

- Homepage with the brand headline, Name your price, and Explore the absurd.
- A starter catalog in both question types: Name your price, and What's it worth.
- Explore board with a type filter. The two types stay in separate result sets.
- Question page with a large price entry, quick starting figures, and the allowed range in the selected currency.
- One answer per browser session per question. A second try opens the existing tag.
- Server-side checks: currency, plain number, range from 1 USD to 100,000,000 USD, rate limit.
- Result tag: the visitor's price, The Internet's Price (median), average, low, high, count, a line from their place in the distribution, and a weirdness line from the spread.
- Opening-lot starter answers so the board is not empty, labeled as such on the tag.
- Currency switcher. Country hint from language and time zone. Opening comparison rates from the European Central Bank via Frankfurter, dated 27 October 2026. Normalized USD median.
- Share: challenge a friend with the question link, copy the result tag, Open Graph images for questions and tags.
- Hypothetical copy on every screen. No accounts, no payments, no question submissions.

Run it:

```bash
npm test
npm run dev
```

Lint and production build:

```bash
npm run lint
npm run build
```

Without `DATABASE_URL`, visitor answers stay in untracked `data/answers.json`, suggestions in `data/suggestions.json`, reports in `data/reports.json`, and accounts in `data/accounts.json`. The opening lot for the starter catalog lives in code.

## Phase 2 — rates and place

- Comparison rates refresh once a day from Frankfurter. The checked-in table from 27 October 2026 is the fallback when the feed is missing or too thin to trust.
- A country header (`x-vercel-ip-country`, `cf-ipcountry`, `cloudfront-viewer-country`, or `x-country-code`) suggests a currency when the visitor has not chosen one. Language and time zone still fill in when there is no usable country.
- The switcher lists a currency only when that feed has a rate for it and the catalog already has its name and symbol. A code the feed does not publish, such as a dirham, is not added.
- The result tag and the footer show the date on the rate book actually in use.
- A find field on every page matches a lot number or words from the title and the deck, then opens that slice of the board. The type filters still apply.
- After a tag, the visitor gets one unanswered lot. Challenging a friend sends that tag. The friend names a price, and the two numbers print together.

## Phase 3 — questions from the crowd

- Suggest a question. No account. The author picks the type. The type cannot be changed later.
- Format check and an obvious-duplicate check. A suggestion does not publish itself.
- A private desk at `/review`, opened with `REVIEW_SECRET`. Approving sets the opening middle and prints the lot. Rejecting leaves it off the board.
- A new lot can go up without a custom drawing.
- Answers, suggestions, and the hourly limit are stored in Neon when `DATABASE_URL` is set. Without it, they stay in local files so this machine still runs. The Neon URL is a free Postgres. The site itself deploys on Vercel’s free plan. Frankfurter stays the free rate source.

An AI reviewer waits until real suggestions exist. The starter catalog stays. Reports are in Phase 4.

## Done, for Phase 3

- A visitor can propose a lot and see a receipt that says it is not public.
- A title that repeats a live lot, or a lot already in the pile, is refused.
- The desk stays closed until `REVIEW_SECRET` is set. A wrong key does not open it.
- An approved lot joins the board, search, and “Another one,” with an opening lot around the middle set at the desk.
- With `DATABASE_URL` unset, proposing and answering still work from the local files.

## Phase 4 — harder to stuff, easier to find (this build)

- A public methodology line on the question and on the result tag: anyone can name one price, and the median is those people, opening lot included.
- A report on a lot or a tag. One report per person per target. It shows on the private desk. Clearing it means the desk has seen it. The tag stays up.
- Accounts, optional: magic link, optional handle, `/u/[handle]`, “Named by” on tags. No login wall. Resend when `RESEND_API_KEY` is set; otherwise the link prints on `/account` for local use.
- Slice B: merge tags and proposals across a person’s linked sessions; optional email when a proposed lot prints.
- Slice C: one answer per signed-in person per lot across browsers; burst and identical-answer watch on the desk.
- Slice D: follow a handle / light digest. Country band waits until answers carry place signals.
- Per-question pages tuned for search: stable titles, descriptions, canonical URLs, sitemap/robots, and share images.

Extreme sincere answers stay. The work is against stuffing, not against weirdness.

## Done, for this slice of Phase 4

- The question page and the result tag say who could answer, and that the Internet’s Price is the middle of those answers.
- Reporting a lot or a tag sends it to `/review`. A wrong reason is refused. Sending the same target again is refused.
- The desk can mark a report seen. That does not remove the answer or the lot.
- A portrait story card downloads from each result. Challenge landing and the duel card make a paired tag shareable.
- Lot of the day rotates by UTC date. Naming a price is one step (no separate guess).
- Explore can sort Hot by recent visitor tags. The starter catalog grew so the board has more lots to cycle.
- Optional accounts: `/account` magic link, optional handle, public `/u/[handle]`, “Named by @handle” on result tags when set. Guests still name every price.
- Continuity: a signed-in person’s tags and proposals follow every linked browser. Naming again opens the existing tag. Propose receipts stay visible across those sessions. When the desk prints a lot, the proposer gets an email if they signed in on that session and mail is set.
- Honesty: signed-in tags store `user_id` with a unique lot constraint. Signing in claims guest tags from that browser. The desk shows burst and identical-stamp watches (flags only; tags stay up).
- Follow + digest: follow a handle from `/u/[handle]`; `/digest` lists recent tags from people you follow. No comments, points, or coins.
- Tag reason: optional one-line note on a named price. Not a comment feed. No reaction stamps.
- Search + ship: lot metadata/OG/canonicals, WebSite + lot JSON-LD, `/sitemap.xml` (lots + public handles; no account), `/robots.txt` (account/digest/review closed), result cards `noindex` with lot canonical, social share hashtags, `metadataBase`, and `docs/SHIP.md` (Neon + Resend + Vercel + Search Console).

## Phase 5 — after people actually use it

- Labeled sponsored questions and branded campaigns.
- Analytics for the owner of a question.
- Advertising that does not make the page look like a finance product.

Virtual currency and real-money bidding stay out unless the product is deliberately redefined. That would be a new plan, not a feature.

## Technical shape

- Next.js (App Router), TypeScript, React, Tailwind as the layout utility under a custom design system.
- Neon Postgres, via `DATABASE_URL`, replaces the JSON files on the free host. The files remain the fallback when that variable is unset. The hourly submit count moves with the answers, because a serverless machine forgets an in-memory limit.
- Session cookie `wtw_sid` identifies a browser. Currency cookie `wtw_ccy` is the visitor's choice. Optional account cookie `wtw_uid` links a signed-in user; sessions map to users in `session_users` / the accounts file.
- Statistics are computed from stored answers. The median is the headline. The average is shown beside it so a wild tag is visible and not in charge.
- Share images are generated, using the same paper, ink, and type as the site.

## Done, for Phase 2

- With no currency chosen, a country header selects that country’s currency and the browser does not replace it.
- A chosen currency still wins over the country header, the language, and the time zone.
- The result tag names the comparison-rate date.
- A currency disappears from the switcher when the feed stops quoting it. An unsourced code never appears.
- If the feed cannot be read, the checked-in rates and their date stay in use.

## Done, for Phase 1

- A new visitor can finish the loop on a phone and on a desktop without instructions.
- Switching currency changes the symbol, the range, the quick figures, and The Internet's Price.
- Two questions of different types never pool their answers.
- Refreshing after an answer does not allow a second price.
- The result line changes when the price sits in a different part of the distribution.
- The page still reads as a printed catalog of opinions, not as a template, a bank, or a survey.
