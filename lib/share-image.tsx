import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function brandFonts() {
  const [bricolage, fraunces, plex] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-700.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Fraunces-650.ttf")),
    readFile(join(process.cwd(), "assets/fonts/IBMPlexMono-500.ttf")),
  ]);

  return [
    { name: "Bricolage", data: bricolage, weight: 700 as const },
    { name: "Fraunces", data: fraunces, weight: 700 as const },
    { name: "Plex", data: plex, weight: 500 as const },
  ];
}

export function ShareCard({
  kicker,
  title,
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
}: {
  kicker: string;
  title: string;
  leftLabel?: string;
  leftValue?: string;
  rightLabel?: string;
  rightValue?: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#e4dccb",
        padding: "42px",
        fontFamily: "Bricolage",
        color: "#1a1511",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          background: "#f7f1e6",
          border: "4px solid #1a1511",
          padding: "36px 42px 32px 64px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 26,
            width: 22,
            height: 22,
            borderRadius: 11,
            background: "#e4dccb",
            border: "3px solid #1a1511",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Plex", fontSize: 22 }}>
          <span>{kicker}</span>
          <span style={{ color: "#5b21b6", letterSpacing: 2 }}>HYPOTHETICAL</span>
        </div>
        <div style={{ display: "flex", fontSize: 54, fontWeight: 700, lineHeight: 1, letterSpacing: -2, marginTop: 28 }}>
          {title}
        </div>
        {leftValue && rightValue ? (
          <div style={{ display: "flex", marginTop: "auto", gap: 36 }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Plex", fontSize: 18, letterSpacing: 2 }}>{leftLabel}</span>
              <span style={{ fontFamily: "Fraunces", fontSize: 48, marginTop: 8 }}>{leftValue}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Plex", fontSize: 18, letterSpacing: 2 }}>{rightLabel}</span>
              <span style={{ fontFamily: "Fraunces", fontSize: 56, color: "#5b21b6", marginTop: 8 }}>{rightValue}</span>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", marginTop: "auto", fontSize: 28, fontWeight: 700 }}>WorthTheWeird</div>
        )}
      </div>
    </div>
  );
}
