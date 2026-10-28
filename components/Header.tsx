import Link from "next/link";
import { Suspense } from "react";
import { CurrencySelect } from "./CurrencySelect";
import { LotFind } from "./LotFind";
import { Wordmark } from "./Wordmark";

export function Header({ currency, codes }: { currency: string; codes: string[] }) {
  return (
    <header className="site-header">
      <Wordmark />
      <p className="header-tagline">Ridiculous questions. Serious prices.</p>
      <div className="header-tools">
        <Link href="/explore" className="nav-paddle">
          Explore the absurd
        </Link>
        <Link href="/propose" className="nav-paddle is-outline">
          Propose a lot
        </Link>
        <CurrencySelect current={currency} codes={codes} />
      </div>
      <Suspense fallback={<div className="lot-find" aria-hidden="true" />}>
        <LotFind />
      </Suspense>
    </header>
  );
}
