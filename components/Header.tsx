import Link from "next/link";
import { Suspense } from "react";
import { CurrencySelect } from "./CurrencySelect";
import { LotFind } from "./LotFind";
import { Wordmark } from "./Wordmark";

export function Header({
  currency,
  codes,
  accountLabel,
  showDigest,
}: {
  currency: string;
  codes: string[];
  accountLabel?: string;
  showDigest?: boolean;
}) {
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
        {showDigest ? (
          <Link href="/digest" className="nav-paddle is-outline">
            Digest
          </Link>
        ) : null}
        <Link href="/account" className="nav-paddle is-outline">
          {accountLabel ?? "Account"}
        </Link>
        <CurrencySelect current={currency} codes={codes} />
      </div>
      <Suspense fallback={<div className="lot-find" aria-hidden="true" />}>
        <LotFind />
      </Suspense>
    </header>
  );
}
