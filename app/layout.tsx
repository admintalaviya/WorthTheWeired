import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, IBM_Plex_Mono } from "next/font/google";
import { CurrencyBoot } from "@/components/CurrencyBoot";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { selectableCurrencies } from "@/lib/currency";
import { comparisonRates } from "@/lib/rates";
import { currencyChoice } from "@/lib/session";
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

export const metadata: Metadata = {
  title: {
    default: "WorthTheWeird",
    template: "%s · WorthTheWeird",
  },
  description:
    "Put a price on the ridiculous. Compare your answer with the internet. Discover what your weirdness is worth.",
  applicationName: "WorthTheWeird",
};

export const viewport: Viewport = {
  themeColor: "#e4dccb",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [currency, rates] = await Promise.all([currencyChoice(), comparisonRates()]);
  const codes = selectableCurrencies(rates, currency.code).map((item) => item.code);

  return (
    <html lang="en" className={`${bricolage.variable} ${fraunces.variable} ${plex.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="shell">
          <Header currency={currency.code} codes={codes} />
          <main id="main">{children}</main>
          <Footer rateLabel={rates.label} />
        </div>
        <CurrencyBoot current={currency.code} explicit={currency.explicit} placed={currency.placed} />
      </body>
    </html>
  );
}
