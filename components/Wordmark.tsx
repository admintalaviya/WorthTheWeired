import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" translate="no" aria-label="WorthTheWeird, home">
      <span className="wordmark-worth">Worth</span>
      <span className="wordmark-the">The</span>
      <span className="wordmark-weird">
        <span className="misprint-offset" aria-hidden="true">
          Weird
        </span>
        <span>Weird</span>
      </span>
    </Link>
  );
}
