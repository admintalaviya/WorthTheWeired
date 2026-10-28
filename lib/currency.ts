export const RATE_AS_OF = "2026-10-27";
export const RATE_LABEL = "27 October 2026";
export const RATE_SOURCE = "European Central Bank via Frankfurter";
export const MIN_USD = 1;
export const MAX_USD = 100_000_000;

export type Currency = {
  code: string;
  name: string;
  symbol: string;
  perUsd: number;
  decimals: number;
  group: "western" | "indian";
};

export const currencies = [
  { code: "USD", name: "US dollar", symbol: "$", perUsd: 1, decimals: 2, group: "western" },
  { code: "EUR", name: "Euro", symbol: "€", perUsd: 0.89686, decimals: 2, group: "western" },
  { code: "GBP", name: "British pound", symbol: "£", perUsd: 0.7503, decimals: 2, group: "western" },
  { code: "INR", name: "Indian rupee", symbol: "₹", perUsd: 95.12, decimals: 2, group: "indian" },
  { code: "JPY", name: "Japanese yen", symbol: "¥", perUsd: 157.82, decimals: 0, group: "western" },
  { code: "AUD", name: "Australian dollar", symbol: "A$", perUsd: 1.4221, decimals: 2, group: "western" },
  { code: "CAD", name: "Canadian dollar", symbol: "C$", perUsd: 1.4023, decimals: 2, group: "western" },
  { code: "CHF", name: "Swiss franc", symbol: "CHF", perUsd: 0.82861, decimals: 2, group: "western" },
  { code: "CNY", name: "Chinese yuan", symbol: "CN¥", perUsd: 6.6675, decimals: 2, group: "western" },
  { code: "HKD", name: "Hong Kong dollar", symbol: "HK$", perUsd: 7.8445, decimals: 2, group: "western" },
  { code: "SGD", name: "Singapore dollar", symbol: "S$", perUsd: 1.2812, decimals: 2, group: "western" },
  { code: "NZD", name: "New Zealand dollar", symbol: "NZ$", perUsd: 1.7535, decimals: 2, group: "western" },
  { code: "KRW", name: "South Korean won", symbol: "₩", perUsd: 1327.75, decimals: 0, group: "western" },
  { code: "BRL", name: "Brazilian real", symbol: "R$", perUsd: 5.3474, decimals: 2, group: "western" },
  { code: "MXN", name: "Mexican peso", symbol: "MX$", perUsd: 18.6368, decimals: 2, group: "western" },
  { code: "ZAR", name: "South African rand", symbol: "R", perUsd: 16.6487, decimals: 2, group: "western" },
  { code: "SEK", name: "Swedish krona", symbol: "kr", perUsd: 9.9368, decimals: 2, group: "western" },
  { code: "NOK", name: "Norwegian krone", symbol: "kr", perUsd: 9.317, decimals: 2, group: "western" },
  { code: "DKK", name: "Danish krone", symbol: "kr", perUsd: 6.7033, decimals: 2, group: "western" },
  { code: "PLN", name: "Polish złoty", symbol: "zł", perUsd: 3.948, decimals: 2, group: "western" },
  { code: "CZK", name: "Czech koruna", symbol: "Kč", perUsd: 21.837, decimals: 2, group: "western" },
  { code: "HUF", name: "Hungarian forint", symbol: "Ft", perUsd: 329.58, decimals: 0, group: "western" },
  { code: "RON", name: "Romanian leu", symbol: "lei", perUsd: 4.7971, decimals: 2, group: "western" },
  { code: "TRY", name: "Turkish lira", symbol: "₺", perUsd: 49.787, decimals: 2, group: "western" },
  { code: "ILS", name: "Israeli shekel", symbol: "₪", perUsd: 3.0496, decimals: 2, group: "western" },
  { code: "THB", name: "Thai baht", symbol: "฿", perUsd: 33.77, decimals: 2, group: "western" },
  { code: "IDR", name: "Indonesian rupiah", symbol: "Rp", perUsd: 18139, decimals: 0, group: "western" },
  { code: "MYR", name: "Malaysian ringgit", symbol: "RM", perUsd: 4.089, decimals: 2, group: "western" },
  { code: "PHP", name: "Philippine peso", symbol: "₱", perUsd: 63.994, decimals: 2, group: "western" },
  { code: "ISK", name: "Icelandic króna", symbol: "kr", perUsd: 122.33, decimals: 0, group: "western" },
] as const satisfies readonly Currency[];

export type CurrencyCode = (typeof currencies)[number]["code"];

const byCode = new Map<string, Currency>(currencies.map((currency) => [currency.code, currency]));

export function isCurrency(code: string): code is CurrencyCode {
  return byCode.has(code);
}

export function getCurrency(code: string): Currency {
  const currency = byCode.get(code);
  if (!currency) {
    throw new Error(`Unknown currency: ${code}`);
  }
  return currency;
}

export type RateBook = {
  asOf: string;
  label: string;
  perUsd: Readonly<Record<string, number>>;
  live: boolean;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function rateLabel(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return isoDate;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

export function fallbackBook(): RateBook {
  return {
    asOf: RATE_AS_OF,
    label: RATE_LABEL,
    perUsd: Object.fromEntries(currencies.map((currency) => [currency.code, currency.perUsd])),
    live: false,
  };
}

const MIN_SOURCED_RATES = 20;

export function bookFromFeed(payload: unknown): RateBook | null {
  if (!payload || typeof payload !== "object") return null;
  const date = "date" in payload ? payload.date : null;
  const rates = "rates" in payload ? payload.rates : null;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (!rates || typeof rates !== "object") return null;

  const perUsd: Record<string, number> = { USD: 1 };
  let sourced = 0;
  for (const [code, value] of Object.entries(rates)) {
    if (!isCurrency(code) || code === "USD") continue;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
    perUsd[code] = value;
    sourced += 1;
  }
  if (sourced < MIN_SOURCED_RATES) return null;

  return { asOf: date, label: rateLabel(date), perUsd, live: true };
}

export function selectableCurrencies(book: RateBook, current?: string): Currency[] {
  const listed: Currency[] = currencies.filter((currency) => {
    const rate = book.perUsd[currency.code];
    return typeof rate === "number" && rate > 0;
  });
  if (current && isCurrency(current) && !listed.some((currency) => currency.code === current)) {
    listed.push(getCurrency(current));
  }
  return listed;
}

function rateFor(code: string, book: RateBook): number {
  const quoted = book.perUsd[code];
  if (typeof quoted === "number" && Number.isFinite(quoted) && quoted > 0) return quoted;
  return getCurrency(code).perUsd;
}

export function toUsd(amount: number, code: string, book: RateBook = fallbackBook()): number {
  return amount / rateFor(code, book);
}

export function fromUsd(usd: number, code: string, book: RateBook = fallbackBook()): number {
  return usd * rateFor(code, book);
}

function groupDigits(whole: string, style: Currency["group"]): string {
  const negative = whole.startsWith("-");
  const digits = negative ? whole.slice(1) : whole;
  const grouped =
    style === "indian"
      ? digits.length <= 3
        ? digits
        : `${digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${digits.slice(-3)}`
      : digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${grouped}`;
}

export function formatMoney(amount: number, code: string): string {
  const currency = getCurrency(code);
  const fractionDigits = currency.decimals === 0 || Math.abs(amount) >= 100 ? 0 : currency.decimals;
  const factor = 10 ** fractionDigits;
  const rounded = Math.round(amount * factor) / factor;
  const [whole, fraction = ""] = rounded.toFixed(fractionDigits).split(".");
  const showFraction = fraction !== "" && !/^0+$/.test(fraction);
  const number = showFraction ? `${groupDigits(whole, currency.group)}.${fraction}` : groupDigits(whole, currency.group);
  const spaced = /\p{L}$/u.test(currency.symbol);
  return spaced ? `${currency.symbol} ${number}` : `${currency.symbol}${number}`;
}

export function minimumAmount(code: string, book: RateBook = fallbackBook()): number {
  const currency = getCurrency(code);
  const raw = fromUsd(MIN_USD, code, book);
  return currency.decimals === 0 ? Math.max(1, Math.ceil(raw)) : Math.ceil(raw);
}

export function maximumAmount(code: string, book: RateBook = fallbackBook()): number {
  const currency = getCurrency(code);
  const raw = fromUsd(MAX_USD, code, book);
  return currency.decimals === 0 ? Math.max(1, Math.floor(raw)) : Math.floor(raw);
}

export function currencySymbol(code: string): string {
  return getCurrency(code).symbol;
}

export function parseAmount(raw: string, code: string): number | null {
  const cleaned = raw.trim().replace(/[\s,]/g, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const decimals = cleaned.includes(".") ? cleaned.split(".")[1].length : 0;
  if (decimals > getCurrency(code).decimals) return null;
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return amount;
}

const PICK_ANCHORS_USD = [20, 100, 500, 2000, 10000];

export function niceLocal(usd: number, code: string, book: RateBook = fallbackBook()): number {
  const raw = fromUsd(usd, code, book);
  if (raw <= 0) return 0;
  const currency = getCurrency(code);
  const base = currency.decimals === 0 ? Math.max(1, raw) : raw;
  const exponent = Math.floor(Math.log10(base));
  const magnitude = 10 ** exponent;
  const leading = base / magnitude;
  const nice = leading < 1.5 ? 1 : leading < 3.5 ? 2 : leading < 7.5 ? 5 : 10;
  const rounded = nice * magnitude;
  if (currency.decimals === 0) return Math.round(rounded);
  return Math.round(rounded * 100) / 100;
}

export function quickPicks(code: string, book: RateBook = fallbackBook()): number[] {
  const picks: number[] = [];
  const seen = new Set<number>();
  for (const usd of PICK_ANCHORS_USD) {
    const value = niceLocal(usd, code, book);
    const normalized = toUsd(value, code, book);
    if (normalized < MIN_USD || normalized > MAX_USD || seen.has(value)) continue;
    seen.add(value);
    picks.push(value);
  }
  return picks;
}

const LANGUAGE_CODES: [string, CurrencyCode][] = [
  ["en-in", "INR"],
  ["hi", "INR"],
  ["en-gb", "GBP"],
  ["en-au", "AUD"],
  ["en-ca", "CAD"],
  ["en-sg", "SGD"],
  ["en-nz", "NZD"],
  ["en-za", "ZAR"],
  ["en-hk", "HKD"],
  ["en-ie", "EUR"],
  ["en-us", "USD"],
  ["en", "USD"],
  ["ja", "JPY"],
  ["ko", "KRW"],
  ["zh-hk", "HKD"],
  ["zh-sg", "SGD"],
  ["zh", "CNY"],
  ["pt-br", "BRL"],
  ["pt", "EUR"],
  ["es-mx", "MXN"],
  ["es", "EUR"],
  ["fr", "EUR"],
  ["de-ch", "CHF"],
  ["de", "EUR"],
  ["it", "EUR"],
  ["nl", "EUR"],
  ["pl", "PLN"],
  ["cs", "CZK"],
  ["hu", "HUF"],
  ["ro", "RON"],
  ["sv", "SEK"],
  ["nb", "NOK"],
  ["nn", "NOK"],
  ["da", "DKK"],
  ["tr", "TRY"],
  ["he", "ILS"],
  ["id", "IDR"],
  ["ms", "MYR"],
  ["th", "THB"],
  ["fil", "PHP"],
  ["tl", "PHP"],
  ["is", "ISK"],
];

export function currencyFromLanguage(language: string): CurrencyCode | null {
  const normalized = language.toLowerCase();
  for (const [prefix, code] of LANGUAGE_CODES) {
    if (normalized === prefix || normalized.startsWith(`${prefix}-`)) return code;
  }
  return null;
}

export function currencyFromAcceptLanguage(header: string | null): CurrencyCode {
  if (!header) return "USD";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qualityParam = params.find((param) => param.trim().startsWith("q="));
      const quality = qualityParam ? Number(qualityParam.split("=")[1]) : 1;
      return { tag: tag.trim(), quality: Number.isFinite(quality) ? quality : 0 };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const entry of ranked) {
    const code = currencyFromLanguage(entry.tag);
    if (code) return code;
  }
  return "USD";
}

const TIME_ZONES: Record<string, CurrencyCode> = {
  "Asia/Kolkata": "INR",
  "Asia/Calcutta": "INR",
  "Asia/Tokyo": "JPY",
  "Asia/Seoul": "KRW",
  "Asia/Shanghai": "CNY",
  "Asia/Hong_Kong": "HKD",
  "Asia/Singapore": "SGD",
  "Asia/Bangkok": "THB",
  "Asia/Jakarta": "IDR",
  "Asia/Makassar": "IDR",
  "Asia/Jayapura": "IDR",
  "Asia/Kuala_Lumpur": "MYR",
  "Asia/Manila": "PHP",
  "Asia/Jerusalem": "ILS",
  "Europe/London": "GBP",
  "Europe/Dublin": "EUR",
  "Europe/Paris": "EUR",
  "Europe/Berlin": "EUR",
  "Europe/Madrid": "EUR",
  "Europe/Rome": "EUR",
  "Europe/Amsterdam": "EUR",
  "Europe/Brussels": "EUR",
  "Europe/Vienna": "EUR",
  "Europe/Lisbon": "EUR",
  "Europe/Athens": "EUR",
  "Europe/Helsinki": "EUR",
  "Europe/Warsaw": "PLN",
  "Europe/Prague": "CZK",
  "Europe/Budapest": "HUF",
  "Europe/Bucharest": "RON",
  "Europe/Stockholm": "SEK",
  "Europe/Oslo": "NOK",
  "Europe/Copenhagen": "DKK",
  "Europe/Zurich": "CHF",
  "Europe/Istanbul": "TRY",
  "America/New_York": "USD",
  "America/Chicago": "USD",
  "America/Denver": "USD",
  "America/Los_Angeles": "USD",
  "America/Phoenix": "USD",
  "America/Toronto": "CAD",
  "America/Vancouver": "CAD",
  "America/Mexico_City": "MXN",
  "America/Sao_Paulo": "BRL",
  "Australia/Sydney": "AUD",
  "Australia/Melbourne": "AUD",
  "Australia/Perth": "AUD",
  "Pacific/Auckland": "NZD",
  "Africa/Johannesburg": "ZAR",
  "Atlantic/Reykjavik": "ISK",
};

export function currencyFromTimeZone(timeZone: string): CurrencyCode | null {
  return TIME_ZONES[timeZone] ?? null;
}

const COUNTRY_CURRENCY: Record<string, CurrencyCode> = {
  US: "USD",
  PR: "USD",
  GU: "USD",
  VI: "USD",
  AS: "USD",
  MP: "USD",
  EC: "USD",
  SV: "USD",
  PA: "USD",
  TL: "USD",
  MH: "USD",
  FM: "USD",
  PW: "USD",
  AT: "EUR",
  BE: "EUR",
  BG: "EUR",
  HR: "EUR",
  CY: "EUR",
  EE: "EUR",
  FI: "EUR",
  FR: "EUR",
  DE: "EUR",
  GR: "EUR",
  IE: "EUR",
  IT: "EUR",
  LV: "EUR",
  LT: "EUR",
  LU: "EUR",
  MT: "EUR",
  NL: "EUR",
  PT: "EUR",
  SK: "EUR",
  SI: "EUR",
  ES: "EUR",
  AD: "EUR",
  MC: "EUR",
  SM: "EUR",
  VA: "EUR",
  ME: "EUR",
  XK: "EUR",
  AX: "EUR",
  GP: "EUR",
  MQ: "EUR",
  GF: "EUR",
  RE: "EUR",
  YT: "EUR",
  BL: "EUR",
  MF: "EUR",
  PM: "EUR",
  GB: "GBP",
  IM: "GBP",
  JE: "GBP",
  GG: "GBP",
  IN: "INR",
  JP: "JPY",
  AU: "AUD",
  CX: "AUD",
  CC: "AUD",
  NF: "AUD",
  KI: "AUD",
  NR: "AUD",
  TV: "AUD",
  CA: "CAD",
  CH: "CHF",
  LI: "CHF",
  CN: "CNY",
  HK: "HKD",
  SG: "SGD",
  NZ: "NZD",
  CK: "NZD",
  NU: "NZD",
  KR: "KRW",
  BR: "BRL",
  MX: "MXN",
  ZA: "ZAR",
  SE: "SEK",
  NO: "NOK",
  SJ: "NOK",
  DK: "DKK",
  FO: "DKK",
  GL: "DKK",
  PL: "PLN",
  CZ: "CZK",
  HU: "HUF",
  RO: "RON",
  TR: "TRY",
  IL: "ILS",
  TH: "THB",
  ID: "IDR",
  MY: "MYR",
  PH: "PHP",
  IS: "ISK",
};

export function currencyFromCountry(country: string | null | undefined): CurrencyCode | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  return COUNTRY_CURRENCY[code] ?? null;
}

const GEO_HEADERS = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country", "x-country-code"];

export function currencyFromGeoHeaders(getHeader: (name: string) => string | null): CurrencyCode | null {
  for (const name of GEO_HEADERS) {
    const raw = getHeader(name)?.trim().toUpperCase() ?? "";
    if (!/^[A-Z]{2}$/.test(raw) || raw === "XX" || raw === "T1") continue;
    return currencyFromCountry(raw);
  }
  return null;
}
