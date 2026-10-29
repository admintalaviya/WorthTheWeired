import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" translate="no" aria-label="WorthTheWeird, home">
      <BrandMark />
      <span className="wordmark-type">
        <span className="wordmark-worth">Worth</span>
        <span className="wordmark-the">The</span>
        <span className="wordmark-weird">
          <span className="misprint-offset" aria-hidden="true">
            Weird
          </span>
          <span>Weird</span>
        </span>
      </span>
    </Link>
  );
}
