import { ImageResponse } from "next/og";
import { findVisitorById, summarize } from "@/lib/community";
import { formatMoney, fromUsd } from "@/lib/currency";
import { findQuestion } from "@/lib/catalog";
import { comparisonRates } from "@/lib/rates";
import { brandFonts, ShareCard } from "@/lib/share-image";
import { comparisonLine } from "@/lib/voice";
import { placement } from "@/lib/stats";

export const runtime = "nodejs";
export const alt = "A WorthTheWeird result tag";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const question = await findQuestion(slug);
  const answer = await findVisitorById(id);
  const summary = question ? await summarize(question.slug) : null;
  const rates = await comparisonRates();
  const title = question?.title ?? "This lot is not on the board.";
  const named = answer ? formatMoney(answer.amount, answer.currency) : "";
  const internet =
    answer && summary
      ? formatMoney(fromUsd(summary.medianUsd, answer.currency, rates), answer.currency)
      : "";
  const place = answer && summary ? placement(answer.amountUsd, summary.amountsUsd) : null;
  const verdict = question && place ? comparisonLine(question.type, place) : undefined;

  return new ImageResponse(
    (
      <ShareCard
        kicker={question ? `LOT ${question.lot}` : "WORTHTHEWEIRD"}
        title={title}
        leftLabel="NAMED"
        leftValue={named || "Unprinted"}
        rightLabel="THE INTERNET’S PRICE"
        rightValue={internet || "Unprinted"}
        verdict={verdict}
      />
    ),
    {
      ...size,
      fonts: await brandFonts(),
    },
  );
}
