import { bookFromFeed, fallbackBook, type RateBook } from "./currency";

const FRANKFURTER_URL = "https://api.frankfurter.dev/v1/latest?base=USD";
const ONE_DAY = 60 * 60 * 24;

export async function comparisonRates(): Promise<RateBook> {
  try {
    const response = await fetch(FRANKFURTER_URL, {
      headers: {
        accept: "application/json",
        "user-agent": "WorthTheWeird/1.0",
      },
      next: { revalidate: ONE_DAY },
    });
    if (!response.ok) return fallbackBook();
    return bookFromFeed(await response.json()) ?? fallbackBook();
  } catch {
    return fallbackBook();
  }
}
