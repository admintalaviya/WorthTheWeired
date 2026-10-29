/**
 * Rasterize brand/*.svg → brand/*.png for social / stores / press.
 * Run: node scripts/render-brand.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const brand = join(root, "brand");

const jobs = [
  { svg: "icon.svg", png: "icon.png", width: 32 },
  { svg: "icon-512.svg", png: "icon-512.png", width: 512 },
  { svg: "mark.svg", png: "mark.png", width: 512 },
  { svg: "wordmark-lockup.svg", png: "wordmark-lockup.png", width: 1440 },
  { svg: "banner.svg", png: "banner.png", width: 2400 },
  { svg: "icon-512.svg", png: "apple-touch-icon.png", width: 180 },
];

async function main() {
  let Resvg;
  try {
    ({ Resvg } = await import("@resvg/resvg-js"));
  } catch {
    console.error("Install the renderer once: npm install -D @resvg/resvg-js");
    process.exit(1);
  }

  for (const job of jobs) {
    const svg = readFileSync(join(brand, job.svg));
    const rendered = new Resvg(svg, {
      fitTo: { mode: "width", value: job.width },
      font: { loadSystemFonts: true },
    }).render();
    const out = join(brand, job.png);
    writeFileSync(out, rendered.asPng());
    console.log("wrote", out.replace(root + "/", ""));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
