# WorthTheWeird

WorthTheWeird is a social entertainment platform where people put hypothetical prices on absurd situations and see what those situations are worth to the people who answered.

Tagline: Ridiculous questions. Serious prices.
Descriptor: The Internet's Auction of Opinions.
Personality: playful, witty, surprising, curious, internet-native, shareable.

The audience is worldwide. A visitor names a price in their own currency and reads the result in that currency.

## The question everything serves

What would it take for you to say yes?

A visitor picks a ridiculous situation, names a hypothetical price, sees how that price sits against the crowd, and shares the result.

## Money is a unit of opinion

WorthTheWeird uses hypothetical prices. A dollar, rupee, euro, or yen amount is the answer to a question. The platform does not run auctions, take deposits, make offers, move money, or pay anyone.

If someone says they would need ₹50,000 to give up their phone for a month, WorthTheWeird records that opinion and compares it with other opinions. It does not owe them ₹50,000.

Virtual currency and real-money bidding are out of this product. They are a different business, with different legal and operational weight, and they are not on the roadmap for the current phases.

There are three kinds of "value," and only the first two belong here:

- Hypothetical value: what a person says they would pay, or would need to be paid.
- Community-perceived value: a summary of those answers, led by the median.
- Actual market value: what someone pays or receives in a real transaction. WorthTheWeird does not produce this.

## Who decides the price

Nobody sets an official price. The people who answer create a benchmark for that question.

The page leads with the community median and calls it **The Internet's Price**. Next to it, always: how many people answered, the average, the lowest, the highest, and a short read of the spread.

The median is the middle answer. One wild number can drag the average up. The median stays put. It is a summary of participants, not a fact about the whole world, and not a valuation. Small samples say so by showing the count.

## Two kinds of question

Every question is one type. The two types never share a result.

**Name your price.** How much would you need to be paid to accept the situation?

**What's it worth.** How much would you hypothetically pay to get the benefit?

Each question has its own answers and its own statistics.

## Extreme and random answers

An unusual number is an opinion. WorthTheWeird keeps it when it is inside the allowed range, passes server-side checks, and clears the basic rules. The range in this version is 1 USD to 100,000,000 USD, converted into the currency on screen.

The median, the count, and the spread carry the result. A single joke at the edge does not become the headline number. The line under a person's price ("surprisingly easy to convince", "higher than most", "nearly priceless") comes from where their answer sits in the real distribution.

## Worldwide currency

The visitor's country suggests a currency. They can switch it. The amount they type is stored as:

- the original amount
- the currency code
- one normalized USD value, using a comparison rate

The Internet's Price is computed on the normalized values, then shown in the viewer's currency. When a shared tag was named in another currency, the card also shows that named price converted, so the two figures can be read side by side.

Comparison rates are European Central Bank figures via Frankfurter, refreshed once a day. The copy on the tag names the date of the rates in use. A checked-in table from 27 October 2026 is the fallback. The rates exist so a rupee answer and a dollar answer can sit on one median. They are not a bank rate, and nothing is for sale.

The visitor’s country, when the host provides it and they have not chosen a currency, suggests one. Only currencies that the rate feed actually quotes are offered.

Minimum and maximum limits are set in USD and displayed in the selected currency.

## The WorthTheWeird Score

Each answered question has a result tag made only from its real distribution:

- The Internet's Price (the median)
- the response count
- the average
- the range
- a weirdness line about how split or steady the answers are

That tag is the score. It is not an invented valuation. A separate numeric measure of disagreement can come later, and if it does, the formula is shown.

## Questions on the board

This version ships a starter catalog written for the product, in both question types. Each question includes an opening lot of starter answers so the first visitor has a crowd to compare against. The result tag says how many of the answers are from that opening lot and how many were named by visitors.

Anyone can suggest a question without an account. The suggestion picks a type, and that type stays put. A format check and a duplicate check run first. A private desk approves or rejects it. A suggestion does not become a public question by itself. The person who suggested it does not set the opening middle. An AI reviewer is not part of this version.

Anyone can report a public lot or a printed tag. The report goes to the same private desk. Marking it seen does not take the lot or the tag down. One person can send a given target once.

## Keeping the results honest

This version:

- allows one answer per browser session per question
- checks the amount, currency, and range on the server
- rate-limits how fast one session can submit
- headlines the median
- shows the response count, including the opening-lot split
- keeps extreme answers that pass the range
- says, on the question and on the result tag, that anyone can name one price and that the Internet’s Price is the middle of the people who did
- accepts a report on a lot or a tag and shows it on the private desk

Accounts are optional. A magic link signs someone in without a password. Guests keep naming prices with no wall. An optional handle prints “Named by @handle” on that person’s tags and opens `/u/[handle]`. Signing in links browsers: tags and held proposals follow that person, and a printed lot can email them when mail is configured. A signed-in person gets one tag per lot across browsers. The desk can see burst and identical-stamp watches without deleting weird opinions. You can follow a handle and read a digest of their tags. A tag can carry one optional plain-language line about why the price was named—not comments, points, coins, or reaction stamps. Unusual opinions stay. Stuffing the lot is what gets limited. A report does not delete an answer.

## How the business can earn, later

Hypothetical prices are not the revenue. Possible models, none of them in this build:

- advertising around questions and results
- sponsored questions, always labeled
- branded hypothetical campaigns
- premium analytics for someone running their own question

The sponsor would pay for the campaign. The numbers people type are still opinions.

## Voice

Clever, short, and a little surprising. Headlines sound like a friend sent them. The interface never sounds like a bank, a survey, or a marketplace. Every public screen makes it obvious the price is hypothetical.

Homepage headline: How much would it take?
Supporting line: Put a price on the ridiculous. Compare it with the internet.
Primary action: Name your price.
Secondary action: Explore the absurd, in the header. Propose a lot sits beside it; Digest and Account fold under The desk when signed in. Find a lot lives on Explore.

After the reveal, an encore block pushes the next move: **Stamp another lot** (primary paddle to the next unanswered lot) and **Challenge a friend** (share paddle). Same-pile tags sit under that. Save story card and Copy this tag stay as secondary tools.

Lot of the day is one question for the whole world that UTC day. Explore can show Hot lots, led by recent visitor tags.

## What this version is

Phase 4 adds a public methodology line, reports to the private desk, optional accounts, follow/digest, and an optional reason line on a tag. Answers, suggestions, reports, and accounts live in Neon when `DATABASE_URL` is set, and in local files when it is not, so a free host can keep them. Lot pages are tuned for search (titles, descriptions, sitemap). A short platform brief (what it is, how to use, feature status, stack) is in `docs/OVERVIEW.md`. How to deploy is in `docs/SHIP.md`. The visual system is specified in `docs/DESIGN.md`. The build sequence is in `docs/PLAN.md`.
