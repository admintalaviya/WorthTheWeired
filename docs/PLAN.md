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

Answers from visitors are stored in `data/answers.json`, which is local and untracked. The opening lot lives in code.

## Phase 2 — rates and place (this build)

- Comparison rates refresh once a day from Frankfurter. The checked-in table from 27 October 2026 is the fallback when the feed is missing or too thin to trust.
- A country header (`x-vercel-ip-country`, `cf-ipcountry`, `cloudfront-viewer-country`, or `x-country-code`) suggests a currency when the visitor has not chosen one. Language and time zone still fill in when there is no usable country.
- The switcher lists a currency only when that feed has a rate for it and the catalog already has its name and symbol. A code the feed does not publish, such as a dirham, is not added.
- The result tag and the footer show the date on the rate book actually in use.
- A find field on every page matches a lot number or words from the title and the deck, then opens that slice of the board. The type filters still apply.
- After a tag, the visitor gets one unanswered lot. Challenging a friend sends that tag. The friend names a price, and the two numbers print together.

## Phase 3 — questions from the crowd

- Suggest a question. The author picks the type. The type cannot be changed later.
- Format check, obvious-duplicate check, AI-assisted moderation, human review when the checks are unsure.
- Only approved questions join the public board.
- Report a question or an answer.

The starter catalog stays. The board should feel alive before a single suggestion arrives.

## Phase 4 — harder to stuff, easier to find

- Accounts, optional, so a person can answer from more than one browser without double-counting.
- Stronger limits on repeated sessions, automated bursts, and coordinated identical answers.
- Public methodology line on each tag: who could answer, and that the median is those people.
- Per-question pages tuned for search: stable titles, descriptions, and share images.
- Reporting tools for the review queue.

Extreme sincere answers stay. The work is against stuffing, not against weirdness.

## Phase 5 — after people actually use it

- Labeled sponsored questions and branded campaigns.
- Analytics for the owner of a question.
- Advertising that does not make the page look like a finance product.

Virtual currency and real-money bidding stay out unless the product is deliberately redefined. That would be a new plan, not a feature.

## Technical shape

- Next.js (App Router), TypeScript, React, Tailwind as the layout utility under a custom design system.
- PostgreSQL replaces the JSON file when submissions, accounts, and moderation need it.
- Session cookie `wtw_sid` identifies a browser. Currency cookie `wtw_ccy` is the visitor's choice.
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
