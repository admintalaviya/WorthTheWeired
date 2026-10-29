import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon — misprinted luggage tag on ledger paper. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#e4dccb",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 118,
            height: 132,
            background: "#5b21b6",
            opacity: 0.2,
            top: 30,
            left: 38,
            clipPath: "polygon(0 0, 72% 0, 100% 18%, 100% 100%, 0 100%)",
          }}
        />
        <div
          style={{
            width: 118,
            height: 132,
            background: "#f7f1e6",
            border: "4px solid #1a1511",
            display: "flex",
            flexDirection: "column",
            padding: "22px 18px 18px 22px",
            clipPath: "polygon(0 0, 72% 0, 100% 18%, 100% 100%, 0 100%)",
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              border: "3px solid #1a1511",
              background: "#e4dccb",
              marginBottom: 28,
            }}
          />
          <div style={{ width: 62, height: 8, background: "#5b21b6", marginBottom: 12 }} />
          <div style={{ width: 44, height: 8, background: "#5b21b6" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
