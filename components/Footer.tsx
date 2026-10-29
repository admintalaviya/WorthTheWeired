import { BrandMark } from "@/components/BrandMark";
import { RATE_SOURCE } from "@/lib/currency";

export function Footer({ rateLabel }: { rateLabel: string }) {
  return (
    <footer className="site-footer">
      <p className="footer-brand">
        <BrandMark className="brand-mark brand-mark-footer" />
        <span translate="no">WorthTheWeird</span>
      </p>
      <p className="rubber">Hypothetical</p>
      <p>WorthTheWeird records opinions, not transactions. No auctions, no payments, no payouts.</p>
      <p className="mono footer-note">
        The Internet’s Price is the middle answer from people on that question, including an opening lot of starter
        answers. Comparison rates are {RATE_SOURCE} figures from {rateLabel}. They line answers up. Nobody is charging
        you.
      </p>
    </footer>
  );
}
