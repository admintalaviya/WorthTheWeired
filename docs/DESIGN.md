# Design direction

WorthTheWeird should look like a specific printed object: an auction catalog of absurd opinions, set on ledger paper. Someone should be able to recognize a screenshot with the logo covered.

If a layout could belong to any startup template, it is wrong.

## Brand assets

All reusable brand files live in **`brand/`** (see `brand/README.md`).

| Asset | Path |
|-------|------|
| Primary mark (tag) | `brand/mark.svg` |
| Favicon source | `brand/icon.svg` → also `app/icon.svg` |
| Large icon | `brand/icon-512.svg` |
| Wordmark + mark | `brand/wordmark-lockup.svg` |
| Banner / cover | `brand/banner.svg` + `brand/banner.png` |

The mark is a **misprinted luggage tag**: cut corner, punch hole, violet offset ink on paper. Never a monogram circle, gavel, or money bag. Regenerate rasters with `npm run brand:render`.

## The object

Question cards are luggage tags. A corner is cut. A hole is punched. A dashed line marks where the stub would tear. The result is the same object after the price has been stamped on it.

The page is warm ledger paper, with faint rules and one red margin line down the column, like an exam pad. Violet is misregistered printing ink, not a glow and not a gradient. A single cheap yellow sticker appears on the homepage and nowhere else.

## Type

Three jobs, three faces. They do not swap.

- **Bricolage Grotesque** for the wordmark, questions, buttons, and interface. Big questions are tight, heavy, and left-aligned.
- **Fraunces** for prices only. Money looks more serious than the question, which is the tagline.
- **IBM Plex Mono** for lot numbers, counts, currency codes, and the small print. It is inventory type, used small.

The wordmark is one lockup: Worth, a smaller The, and Weird tilted a degree with a violet shadow, like the plate slipped. It always reads WorthTheWeird.

Headlines that are short enough get a violet offset copy, the misprint. Long questions stay clean ink. The Internet's Price gets the misprint. Not every line does.

No Inter, no system-ui stack as the brand face, no icon font, no emoji as navigation, no illustration of people.

## Color

| Role | Value | Use |
|---|---|---|
| Paper | `#e4dccb` | Page |
| Tag | `#f7f1e6` | Cards, inputs on paper |
| Ink | `#1a1511` | Text, borders, primary button |
| Violet | `#5b21b6` | Misprint, stamps, rules, focus |
| Sticker | `#dff04a` | One homepage sticker |
| Margin | `#c44536` | The ledger line, form errors |

Ink on paper and violet on tag both clear body-text contrast. Yellow is a sticker with ink text, never a text color on the page. The product stays in this light palette. There is no dark theme to keep the paper metaphor intact.

## Layout

The homepage is a poster. "How much / would it / take?" is set as three lines, with Name your price and a quiet How it works link to `/help`. The header keeps Explore the absurd, Propose a lot, and Help as cut-corner paddles. Signed-out visitors get Sign in; signed-in visitors get one desk paddle that opens Digest and Account (or @handle). Currency sits with those tools. The header tagline appears on interior pages only, not on the poster home. Find a lot lives on Explore, not in the global chrome. A featured tag sits beside the poster. Below, two real questions explain the two types, then More on the board (six more tags) with links to Explore, Propose, and Help. There is no feature row, no icon steps, and no logo farm. Help (`/help`) is a wide two-column sheet: copy, CTAs, and three stamped “how a tag prints” steps on the left; live demo lot + sample stamped result on the right; then two piles and a lower split for hypothetical + desk tools. When a tag has a handle, “Named by @handle” sits under the named price in mono, linking to `/u/[handle]`. Profiles offer Follow; Digest is a list of followed tags, not a comment feed. On a result tag, an optional italic one-liner sits under the named price. No reaction stamps on the result.

Explore is a composed 12-column board. Find a lot sits under the intro. Pile filters (All lots / Name your price / What’s it worth) and Order filters (Catalog / Hot) are two labeled rows, not one mush. Tags span 7, 5, 4, 8, 6, 6, then the pattern repeats, so rows finish. Width varies. Type size does not bounce around at random. On a phone the board is one column.

The question page is a narrow column. The question is the largest thing. The input is the second largest: a Fraunces numeral on a thick ink rule, with the currency symbol beside it. Help text names a floor (“From about …”) without printing the catalog ceiling. “How the middle works” folds the methodology. On a phone, Stamp my price sticks to the thumb zone.

The result is one tag, then an encore luggage strip outside the cut corner: addictive line, twin paddles (Stamp another lot + Challenge a friend), next-lot title, same-pile tags, then quieter share tools and fine print folded under Lot fine print.

## Motion

Almost none. The result tag stamps into place: a short offset that settles. The primary button presses 2px on click, like a paddle. Hover on a tag lifts it and deepens the violet shadow. Anything more is cut. `prefers-reduced-motion` removes the stamp and the lift.

## Components to reuse

- **Tag shell.** Cut corner, hole, dashed stub, violet drop shadow. Links on the board, a static frame on the result.
- **Stamp.** Uppercase violet border for the question type: Name your price, or What's it worth. Also the Hypothetical stamp in the footer.
- **Paddle.** The primary button. Ink fill, tag-colored type, a cut corner. Hover turns it violet.
- **Misprint.** A violet copy offset by a few pixels, for short headlines and the community price.
- **Sticker.** Yellow, once, on the homepage: No real money.
- **Lot mark.** One printed object per question, ink with a violet slip. A phone, a pizza, a pillow. No people, no scenes, no icon-set style. It stays smaller than the question. A lot that was just approved can stand without one.
- **Propose.** The same narrow column as a question. Two stamps pick the pile. The question and the catch are underlined fields, not a survey card. The receipt says the lot is held, not public.
- **Report.** A closed line under the lot or the tag. Opening it shows three stamps and sends the note to the desk. The copy says the tag stays up.
- **House.** On a wide screen it sits on the open paper beside the result tag. On a phone it sits under the verdict. Forty miniature luggage tags. Lighter tags in front, heavier tags in back, and the middle row printed “The Internet.” The price on the tag is the violet seat, with the same slipped misprint as the wordmark. The line under the house says you named what the Internet named only when your seat is on that row. No people.

Share images use the same paper, tag, faces, and stamp. A shared picture should look like the site, not like a separate social template. The story card is a tall stamp of the same tag for WhatsApp and Instagram. A challenge opens with a violet duel banner. The duel card on a paired result shows both prices before the verdict.

## Voice on the screen

Short. Specific. A little dry. Typographic apostrophes. No emoji. No exclamation-mark confetti. Errors sound like the catalog: the number is below the smallest tag, or the paddle has a limit.

The hypothetical rule is visible where someone might mistake the number for a charge: under the input, on the result, and in the footer. The footer also states that comparison rates are for lining up answers.

## States

- **Before an answer.** The count is visible. The median is not. Naming a price is the reveal.
- **After an answer.** The question page shows the price already named and a way back to the tag. The form is gone.
- **Someone else's tag.** Their original currency stays. The Internet's Price uses the viewer's currency, with the named price converted beside it when the currencies differ.
- **Empty catalog.** Should not happen while the opening lot exists. A missing lot says it is not on the board.
- **Focus.** A 2px violet outline. The price rule turns violet while the field is focused.
- **Small screens.** The poster stacks. The tag remains a tag. The price stays one line by scaling down, not by wrapping the currency away from the number.

## What would make it look generated

Reject these even if they are faster:

- three columns of features with circles and line icons
- purple gradients, glass panels, or a glow behind the headline
- the same rounded rectangle repeated down the page
- blob people, stock illustrations, or emoji as a visual system
- a centered hero, a metric row, and a testimonial
- Inter, plus a serif used on every heading
- random rotations on every card
- survey chrome: progress bars, Likert rows, "submit response"

The craft bar is the same as the look: keyboard use, named controls, contrast, a skip link, tap targets that fit a thumb, and type that can be read on a phone.
