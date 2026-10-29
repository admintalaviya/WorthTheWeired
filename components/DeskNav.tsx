"use client";

import Link from "next/link";

export function DeskNav({
  accountLabel,
  showDigest,
}: {
  accountLabel: string;
  showDigest: boolean;
}) {
  if (!showDigest) {
    return (
      <Link href="/account" className="nav-paddle is-outline">
        {accountLabel}
      </Link>
    );
  }

  return (
    <details className="desk-nav">
      <summary className="nav-paddle is-outline">The desk</summary>
      <div className="desk-nav-menu">
        <Link href="/digest">Digest</Link>
        <Link href="/account">{accountLabel}</Link>
      </div>
    </details>
  );
}
