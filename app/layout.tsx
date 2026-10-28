import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, IBM_Plex_Mono } from "next/font/google";
import { CurrencyBoot } from "@/components/CurrencyBoot";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { currentUser } from "@/lib/auth";
import { selectableCurrencies } from "@/lib/currency";
import { comparisonRates } from "@/lib/rates";
import { currencyChoice } from "@/lib/session";
import { siteOrigin } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
  weight: ["500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plex",
  weight: "500",
});

const description =
  "Ridiculous questions. Serious prices. Name a hypothetical price, then see The Internet’s Price — the middle of the crowd. No auctions. No payments.";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "WorthTheWeird — The Internet’s Auction of Opinions",
    template: "%s · WorthTheWeird",
  },
  description,
  applicationName: "WorthTheWeird",
  keywords: [
    "hypothetical prices",
    "would you rather money",
    "internet’s price",
    "name your price",
    "absurd questions",
    "WorthTheWeird",
  ],
  authors: [{ name: "WorthTheWeird" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "WorthTheWeird",
    title: "WorthTheWeird — The Internet’s Auction of Opinions",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "WorthTheWeird — The Internet’s Auction of Opinions",
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#e4dccb",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [currency, rates, user] = await Promise.all([currencyChoice(), comparisonRates(), currentUser()]);
  const codes = selectableCurrencies(rates, currency.code).map((item) => item.code);
  const accountLabel = user?.handle ? `@${user.handle}` : user ? "Account" : "Sign in";

  return (
    <html lang="en" className={`${bricolage.variable} ${fraunces.variable} ${plex.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="shell">
          <Header
            currency={currency.code}
            codes={codes}
            accountLabel={accountLabel}
            showDigest={Boolean(user)}
          />
          <main id="main">{children}</main>
          <Footer rateLabel={rates.label} />
        </div>
        <CurrencyBoot current={currency.code} explicit={currency.explicit} placed={currency.placed} />
      </body>
    </html>
  );
}
