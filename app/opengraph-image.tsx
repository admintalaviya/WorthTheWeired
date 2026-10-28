import { ImageResponse } from "next/og";
import { brandFonts, ShareCard } from "@/lib/share-image";

export const runtime = "nodejs";
export const alt = "WorthTheWeird. How much would it take?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <ShareCard
        kicker="THE INTERNET’S AUCTION OF OPINIONS"
        title="How much would it take?"
      />
    ),
    {
      ...size,
      fonts: await brandFonts(),
    },
  );
}
