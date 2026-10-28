import { ImageResponse } from "next/og";
import { findQuestion } from "@/lib/catalog";
import { typeLabel } from "@/lib/questions";
import { brandFonts, ShareCard } from "@/lib/share-image";

export const runtime = "nodejs";
export const alt = "WorthTheWeird lot — name a hypothetical price";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const question = await findQuestion(slug);
  const title = question?.title ?? "This lot is not on the board.";
  const kicker = question ? `LOT ${question.lot} · ${typeLabel(question.type).toUpperCase()}` : "WORTHTHEWEIRD";

  return new ImageResponse(<ShareCard kicker={kicker} title={title} />, {
    ...size,
    fonts: await brandFonts(),
  });
}
