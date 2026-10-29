/** Misprinted luggage tag — primary brand mark for header lockup. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "brand-mark"}
      viewBox="0 0 32 32"
      width="32"
      height="32"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5 5h14L25 11v16H5V5Z"
        fill="#5b21b6"
        opacity="0.2"
        transform="translate(1.2 1)"
      />
      <path
        d="M4.5 4.5h14L24.5 10.5V27.5H4.5V4.5Z"
        fill="#f7f1e6"
        stroke="#1a1511"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <circle cx="10" cy="10" r="2.35" fill="#e4dccb" stroke="#1a1511" strokeWidth="1.35" />
      <path d="M11.5 16.5h10.5M11.5 20.5h7.5" stroke="#5b21b6" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}
