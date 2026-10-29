import assert from "node:assert/strict";
import test from "node:test";
import {
  bookFromFeed,
  currencies,
  currencyFromAcceptLanguage,
  currencyFromCountry,
  currencyFromGeoHeaders,
  formatMoney,
  parseAmount,
  quickPicks,
  selectableCurrencies,
  toUsd,
} from "../lib/currency.ts";
import { generateAmounts } from "../lib/distribution.ts";
import { dayKey, lotOfTheDay } from "../lib/daily.ts";
import { byHeat, heatScore } from "../lib/heat.ts";
import { HOUSE_MIDDLE_ROW, HOUSE_SEATS, houseLine, seatIndex } from "../lib/house.ts";
import { duplicateOf, formatLot, openingFromMiddle, slugFromTitle, unusedLot } from "../lib/lots.ts";
import { moreInPile, nextLot } from "../lib/next-lot.ts";
import { questions } from "../lib/questions.ts";
import { filterQuestions } from "../lib/search.ts";
import { formatHandle, normalizeHandle } from "../lib/handle.ts";
import { ownsSession } from "../lib/sessions.ts";
import { siteUrl } from "../lib/site.ts";
import { formatNote } from "../lib/stamps.ts";
import { burstFlags, identicalFlags } from "../lib/watch.ts";
import type { Answer } from "../lib/types.ts";
import { isReportReason } from "../lib/reports.ts";
import { median, placement } from "../lib/stats.ts";
import { mailFailureReason } from "../lib/mail-reason.ts";
import { shareHashtags, withShareHashtags } from "../lib/share-copy.ts";
import { comparisonLine, encoreLine, methodLine, pairLine, priceHelpLine } from "../lib/voice.ts";

test("median ignores a single wild edge", () => {
  assert.equal(median([100, 250, 500, 1000, 1_000_000]), 500);
  assert.equal(median([1, 2, 3, 4]), 2.5);
});

test("placement reads the bottom and the top", () => {
  const values = [10, 20, 30, 40, 50];
  const bottom = placement(10, values);
  const top = placement(50, values);
  assert.equal(bottom.isLowest, true);
  assert.equal(top.isHighest, true);
  assert.equal(comparisonLine("name", bottom), "You’re the easiest yes in this lot.");
  assert.equal(comparisonLine("worth", top), "You want this more than anyone in the lot.");
});

test("a report needs a listed reason", () => {
  assert.equal(isReportReason("stuffed"), true);
  assert.equal(isReportReason("off"), true);
  assert.equal(isReportReason("pull"), true);
  assert.equal(isReportReason("spam"), false);
});

test("the methodology says who the middle belongs to", () => {
  const line = methodLine();
  assert.match(line, /one price/);
  assert.match(line, /middle/);
  assert.match(line, /not a price for the whole world/);
});

test("price help names a floor without printing the ceiling", () => {
  const line = priceHelpLine("₹96");
  assert.match(line, /From about ₹96/);
  assert.match(line, /opinion/);
  assert.doesNotMatch(line, /9,51|100,000,000|to ₹/);
});

test("mail failures never echo Resend payloads or account emails", () => {
  const leaked = mailFailureReason(
    '{"message":"You can only send testing emails to your own email address (admin@example.com). To send emails to oth',
  );
  assert.match(leaked, /Mail did not leave/);
  assert.match(leaked, /Resend account inbox|link on this page/);
  assert.doesNotMatch(leaked, /admin@example\.com|testing emails|\{"message"/);
  const generic = mailFailureReason("rate_limit_exceeded");
  assert.match(generic, /Mail did not leave/);
  assert.doesNotMatch(generic, /rate_limit/);
});

test("share captions carry brand hashtags for social only", () => {
  const nameLot = questions.find((question) => question.type === "name");
  const worthLot = questions.find((question) => question.type === "worth");
  assert.ok(nameLot && worthLot);
  assert.equal(shareHashtags(nameLot), "#WorthTheWeird #InternetsPrice #NameYourPrice");
  assert.equal(shareHashtags(worthLot), "#WorthTheWeird #InternetsPrice #WhatsItWorth");
  const once = withShareHashtags("I named $10.", nameLot);
  assert.match(once, /#WorthTheWeird/);
  assert.equal(withShareHashtags(once, nameLot), once);
});

test("the lot of the day is stable for a UTC day", () => {
  const day = new Date("2026-10-28T12:00:00.000Z");
  const first = lotOfTheDay(questions, day);
  const second = lotOfTheDay(questions, day);
  assert.ok(first);
  assert.equal(first?.slug, second?.slug);
  assert.equal(dayKey(day), "2026-10-28");
  const next = lotOfTheDay(questions, new Date("2026-10-29T12:00:00.000Z"));
  assert.ok(next);
});

test("hot lots put recent visitor tags ahead of quiet ones", () => {
  assert.ok(heatScore(2, 5, 100, 200) > heatScore(10, 0, 100, 200));
  const rows = byHeat([
    {
      question: questions[0]!,
      summary: { count: 10, starterCount: 8, visitorCount: 2, medianUsd: 100, averageUsd: 100, lowUsd: 1, highUsd: 200, amountsUsd: [] },
      recentVisitors: 0,
      score: heatScore(2, 0, 100, 200),
    },
    {
      question: questions[1]!,
      summary: { count: 10, starterCount: 8, visitorCount: 1, medianUsd: 100, averageUsd: 100, lowUsd: 1, highUsd: 2000, amountsUsd: [] },
      recentVisitors: 4,
      score: heatScore(1, 4, 100, 2000),
    },
  ]);
  assert.equal(rows[0]?.question.slug, questions[1]!.slug);
});

test("the house puts the lowest price in front and the highest in back", () => {
  assert.equal(seatIndex(0, false), 0);
  assert.equal(seatIndex(100, false), HOUSE_SEATS - 1);
  assert.equal(seatIndex(50, false), Math.round(0.5 * (HOUSE_SEATS - 1)));
  assert.equal(seatIndex(0, true), Math.floor((HOUSE_SEATS - 1) / 2));
  assert.equal(Math.floor(seatIndex(50, false) / 8), HOUSE_MIDDLE_ROW);
  assert.equal(houseLine(50, false, true), "You named what the Internet named.");
  assert.equal(houseLine(0, false, true), "You left the Internet toward the lighter tags.");
  assert.equal(houseLine(100, false, false), "They left the Internet toward the heavier tags.");
});

test("rupee amounts normalize with the checked-in rate", () => {
  const usd = toUsd(9512, "INR");
  assert.ok(Math.abs(usd - 100) < 0.02);
  assert.equal(parseAmount("50,000", "INR"), 50000);
  assert.equal(parseAmount("10.5", "JPY"), null);
  assert.equal(parseAmount("0", "USD"), null);
});

test("a sourced feed replaces the checked-in rate and ignores an unsourced code", () => {
  const rates = Object.fromEntries(
    currencies
      .filter((currency) => currency.code !== "USD" && currency.code !== "ISK")
      .map((currency) => [currency.code, currency.code === "INR" ? 100 : currency.perUsd]),
  );
  const book = bookFromFeed({ amount: 1, base: "USD", date: "2026-10-28", rates: { ...rates, AED: 3.67 } });
  assert.ok(book);
  assert.equal(book.live, true);
  assert.equal(book.label, "28 October 2026");
  assert.equal(book.perUsd.AED, undefined);
  assert.equal(toUsd(10000, "INR", book), 100);
  const offered = selectableCurrencies(book).map((currency) => currency.code);
  assert.equal(offered.includes("AED"), false);
  assert.equal(offered.includes("ISK"), false);
  assert.equal(selectableCurrencies(book, "ISK").some((currency) => currency.code === "ISK"), true);
});

test("a thin feed stays off the board", () => {
  assert.equal(bookFromFeed({ date: "2026-10-28", rates: { EUR: 0.9, AED: 3.67 } }), null);
  assert.equal(bookFromFeed({ date: "yesterday", rates: { EUR: 0.9 } }), null);
  assert.equal(bookFromFeed(null), null);
});

test("a country hint uses a supported currency", () => {
  assert.equal(currencyFromCountry("in"), "INR");
  assert.equal(currencyFromCountry("BG"), "EUR");
  assert.equal(currencyFromCountry("AE"), null);
  assert.equal(currencyFromCountry("XX"), null);
  assert.equal(
    currencyFromGeoHeaders((name) => {
      if (name === "x-vercel-ip-country") return "XX";
      if (name === "cf-ipcountry") return "FR";
      return null;
    }),
    "EUR",
  );
  assert.equal(
    currencyFromGeoHeaders((name) => (name === "x-vercel-ip-country" ? "AE" : "IN")),
    null,
  );
});

test("language hints beat a later generic tag", () => {
  assert.equal(currencyFromAcceptLanguage("en-IN,en;q=0.8"), "INR");
  assert.equal(currencyFromAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.5"), "EUR");
});

test("quick picks stay inside the printable range", () => {
  const picks = quickPicks("JPY");
  assert.ok(picks.length >= 3);
  assert.ok(picks.every((pick) => Number.isInteger(pick) && pick > 0));
});

test("opening-lot medians stay near the question’s middle", () => {
  const smartphone = generateAmounts({
    seed: 17000,
    count: 64,
    median: 500,
    sigma: 1.15,
    low: 15,
    high: 40000,
    min: 1,
    max: 100_000_000,
  });
  const middle = median(smartphone);
  assert.ok(middle > 250 && middle < 1000, `median was ${middle}`);
});

test("a lot search matches a number or words from the question", () => {
  const slugs = (query: string) => filterQuestions(questions, query).map((question) => question.slug);
  assert.deepEqual(slugs("lot 07"), ["smartphone-month"]);
  assert.deepEqual(slugs("7"), ["smartphone-month"]);
  assert.deepEqual(slugs("30"), ["smartphone-month"]);
  assert.deepEqual(slugs("pizza"), ["pizza-year"]);
  assert.deepEqual(slugs("extra-sleep"), ["extra-sleep"]);
  assert.ok(slugs("pay traffic").includes("never-traffic"));
  assert.deepEqual(slugs("name your price"), []);
  assert.equal(slugs("   ").length, questions.length);
});

test("the next lot skips answers already named", () => {
  const answered = new Set(["pizza-year", "friend-haircut"]);
  assert.equal(nextLot(questions, answered, "pizza-year")?.slug, "monday-forever");
  const all = new Set(questions.map((question) => question.slug));
  assert.equal(nextLot(questions, all, "pizza-year"), undefined);
});

test("more in the same pile stays unanswered and typed", () => {
  const answered = new Set(["pizza-year"]);
  const pile = moreInPile(questions, answered, "name", "pizza-year", 3);
  assert.ok(pile.length > 0);
  assert.ok(pile.every((question) => question.type === "name"));
  assert.ok(pile.every((question) => question.slug !== "pizza-year"));
  assert.ok(pile.every((question) => !answered.has(question.slug)));
});

test("the encore line pushes the next stamp or a duel", () => {
  assert.match(encoreLine({ lowerPercent: 0, isLowest: true, isHighest: false, tiedLot: false }, true), /lightest|Dare/);
  assert.match(encoreLine({ lowerPercent: 50, isLowest: false, isHighest: false, tiedLot: false }, true), /middle|Stamp|challenge/i);
  assert.match(encoreLine({ lowerPercent: 0, isLowest: true, isHighest: true, tiedLot: true }, false), /Name yours/);
});

test("a paired tag says who would take more", () => {
  assert.equal(pairLine("name", 100, 40), "You’d need more than they would. Harder to convince.");
  assert.equal(pairLine("worth", 10, 10), "You named the same price. The argument is a draw.");
  assert.equal(pairLine("worth", 5, 20), "You’d pay less than they would.");
});

test("a proposed lot has to be one price question", () => {
  const ok = formatLot({
    type: "worth",
    title: "How much would you pay to wear a sombrero to every meeting for a month?",
    deck: "You wear it. The meetings stay ordinary. Photos are allowed.",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(slugFromTitle(ok.title), "wear-sombrero-every-meeting-month");
  const statement = formatLot({
    type: "name",
    title: "Give me money for pizza",
    deck: "Pizza every day for a year, no exceptions.",
  });
  assert.equal(statement.ok, false);
  const linked = formatLot({
    type: "name",
    title: "How much would you pay to read https://example.com every morning?",
    deck: "The whole site, every morning, for a year.",
  });
  assert.equal(linked.ok, false);
});

test("a proposed lot that repeats pizza stays off the board", () => {
  const titles = questions.map((question) => ({ title: question.title, lot: question.lot }));
  const hit = duplicateOf("How much would you charge to eat pizza every single day for a year?", titles);
  assert.equal(hit?.lot, "03");
  const fresh = duplicateOf("How much would you pay to wear a sombrero to every meeting for a month?", titles);
  assert.equal(fresh, undefined);
  const used = new Set(questions.map((question) => question.lot));
  const lot = unusedLot(used, "sombrero");
  assert.ok(lot);
  assert.equal(lot?.length, 2);
  assert.equal(used.has(lot ?? ""), false);
  const opening = openingFromMiddle(100);
  assert.ok(opening);
  assert.equal(opening?.count, 48);
  assert.ok(opening && opening.lowUsd < opening.medianUsd && opening.medianUsd < opening.highUsd);
  assert.equal(openingFromMiddle(0), null);
});

test("money formatting keeps a currency symbol", () => {
  assert.match(formatMoney(500, "USD"), /\$|US/);
  assert.match(formatMoney(47560, "INR"), /₹|INR/);
});

test("handles normalize and reject reserved names", () => {
  assert.equal(normalizeHandle("  Weird_One "), "weird_one");
  assert.equal(formatHandle("ab").ok, false);
  assert.equal(formatHandle("1abc").ok, false);
  assert.equal(formatHandle("admin").ok, false);
  const ok = formatHandle("Weird_One");
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.handle, "weird_one");
});

test("linked sessions own each other’s tags", () => {
  const desk = ["browser-a", "browser-b"];
  assert.equal(ownsSession(desk, "browser-a"), true);
  assert.equal(ownsSession(desk, "browser-b"), true);
  assert.equal(ownsSession(desk, "stranger"), false);
});

function visitor(partial: Partial<Answer> & Pick<Answer, "id" | "sessionId" | "questionSlug" | "amountUsd" | "createdAt">): Answer {
  return {
    amount: partial.amountUsd,
    currency: "USD",
    userId: null,
    note: null,
    source: "visitor",
    ...partial,
  };
}

test("burst watch flags a session that stamps many tags fast", () => {
  const now = Date.parse("2026-10-28T12:00:00.000Z");
  const answers = Array.from({ length: 8 }, (_, index) =>
    visitor({
      id: `b${index}`,
      sessionId: "speedy",
      questionSlug: `lot-${index}`,
      amountUsd: 100 + index,
      createdAt: new Date(now - index * 30_000).toISOString(),
    }),
  );
  const flags = burstFlags(answers, now);
  assert.equal(flags.length, 1);
  assert.equal(flags[0]?.count, 8);
});

test("identical watch flags many sessions naming the same USD on one lot", () => {
  const now = Date.parse("2026-10-28T12:00:00.000Z");
  const answers = Array.from({ length: 5 }, (_, index) =>
    visitor({
      id: `i${index}`,
      sessionId: `s${index}`,
      questionSlug: "pizza-year",
      amountUsd: 1000,
      createdAt: new Date(now - index * 60_000).toISOString(),
    }),
  );
  const flags = identicalFlags(answers, now);
  assert.equal(flags.length, 1);
  assert.equal(flags[0]?.sessionCount, 5);
  assert.equal(flags[0]?.questionSlug, "pizza-year");
});

test("tag notes stay short and link-free", () => {
  assert.equal(formatNote("").ok, true);
  assert.equal(formatNote("  traffic is hell  ").ok, true);
  const linked = formatNote("see https://example.com");
  assert.equal(linked.ok, false);
});

test("site URLs stay absolute for search and mail", () => {
  assert.match(siteUrl("/"), /^https?:\/\//);
  assert.match(siteUrl("/q/pizza-year"), /\/q\/pizza-year$/);
});
