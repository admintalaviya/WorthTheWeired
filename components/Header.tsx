import Link from "next/link";
import { CurrencySelect } from "./CurrencySelect";
import { DeskNav } from "./DeskNav";
import { HeaderTagline } from "./HeaderTagline";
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
      <HeaderTagline />
      <div className="header-tools">
        <Link href="/explore" className="nav-paddle">
          Explore the absurd
        </Link>
        <Link href="/propose" className="nav-paddle is-outline">
          Propose a lot
        </Link>
        <Link href="/help" className="nav-paddle is-outline">
          Help
        </Link>
        <DeskNav accountLabel={accountLabel ?? "Account"} showDigest={Boolean(showDigest)} />
        <CurrencySelect current={currency} codes={codes} />
      </div>
    </header>
  );
}
