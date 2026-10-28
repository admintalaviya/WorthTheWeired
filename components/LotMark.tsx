import type { ReactNode } from "react";

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Plate({ children }: { children: ReactNode }) {
  return (
    <svg className="lot-mark" viewBox="0 0 64 64" aria-hidden="true">
      <g className="lot-mark-slip">{children}</g>
      <g>{children}</g>
    </svg>
  );
}

function phone() {
  return (
    <>
      <path className="solid" d="M8 42h48v14H8z" {...line} />
      <path d="M28 49h8" {...line} />
      <rect className="solid" x="22" y="6" width="20" height="34" rx="3" {...line} />
      <path d="M28 34h8" {...line} />
    </>
  );
}

function scissors() {
  return (
    <>
      <circle className="solid" cx="16" cy="46" r="7" {...line} />
      <circle className="solid" cx="30" cy="46" r="7" {...line} />
      <path d="M20 41 50 14M26 41 50 28" {...line} />
      <circle cx="34" cy="36" r="1.7" fill="currentColor" stroke="none" />
    </>
  );
}

function pizza() {
  return (
    <>
      <circle className="solid" cx="30" cy="38" r="18" {...line} />
      <path d="M30 38V20M30 38l16 6M30 38 16 50" {...line} />
      <circle cx="24" cy="34" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="36" cy="42" r="1.7" fill="currentColor" stroke="none" />
      <path className="solid" d="M6 40l12 10 2-14z" {...line} />
    </>
  );
}

function monday() {
  return (
    <>
      <rect className="solid" x="14" y="14" width="36" height="40" rx="2" {...line} />
      <path d="M14 26h36M24 8v10M40 8v10" {...line} />
      <path d="M24 46V34l6 7 6-7v12" {...line} />
    </>
  );
}

function history() {
  return (
    <>
      <rect className="solid" x="8" y="8" width="48" height="13" rx="1.5" {...line} />
      <path d="M16 14.5h28" {...line} />
      <rect className="solid" x="12" y="26" width="42" height="13" rx="1.5" {...line} />
      <path d="M20 32.5h24" {...line} />
      <rect className="solid" x="6" y="44" width="46" height="13" rx="1.5" {...line} />
      <path d="M14 50.5h26" {...line} />
    </>
  );
}

function fiveMinutes() {
  return (
    <>
      <circle className="solid" cx="32" cy="36" r="17" {...line} />
      <rect className="solid" x="27" y="10" width="10" height="7" rx="1" {...line} />
      <path d="M32 36V24M32 36l9 6" {...line} />
      <circle cx="32" cy="36" r="1.6" fill="currentColor" stroke="none" />
    </>
  );
}

function jam() {
  return (
    <>
      <path d="M6 48h52" {...line} />
      <rect className="solid" x="7" y="32" width="15" height="10" rx="2" {...line} />
      <rect className="solid" x="25" y="32" width="15" height="10" rx="2" {...line} />
      <rect className="solid" x="43" y="32" width="15" height="10" rx="2" {...line} />
      <circle cx="11" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="18" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="29" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="36" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="47" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="54" cy="44" r="2.2" fill="currentColor" stroke="none" />
      <path d="M12 54 54 16" {...line} />
    </>
  );
}

function pillow() {
  return (
    <>
      <rect className="solid" x="6" y="20" width="52" height="28" rx="13" {...line} />
      <path d="M18 34h28" {...line} />
    </>
  );
}

function phrasebook() {
  return (
    <>
      <path className="solid" d="M32 16C24 12 16 12 8 16v32c8-4 16-4 24 0V16z" {...line} />
      <path className="solid" d="M32 16c8-4 16-4 24 0v32c-8-4-16-4-24 0V16z" {...line} />
      <path d="M32 16v32M40 28h12M40 35h12M40 42h9" {...line} />
    </>
  );
}

function silence() {
  return (
    <>
      <circle className="solid" cx="12" cy="42" r="3" {...line} />
      <circle className="solid" cx="22" cy="42" r="3" {...line} />
      <path d="M12 44c1 6 0 9-4 11M22 44c1 6 0 9-4 11" {...line} />
      <circle className="solid" cx="40" cy="24" r="3" {...line} />
      <circle className="solid" cx="50" cy="24" r="3" {...line} />
      <path d="M40 22c1-6 0-9-4-11M50 22c1-6 0-9-4-11" {...line} />
    </>
  );
}

function shirt() {
  return (
    <>
      <path className="solid" d="M24 14 32 22 40 14l14 10-8 8v20H18V32l-8-8 14-10z" {...line} />
      <path d="M32 22v30" {...line} />
    </>
  );
}

function voice() {
  return (
    <>
      <path d="M6 36c5-12 9-12 14 0s9 12 14 0 9-12 14 0 9 12 12 0" {...line} />
      <path d="M16 52 50 14" {...line} />
    </>
  );
}

function appIcon() {
  return (
    <>
      <rect className="solid" x="14" y="10" width="36" height="44" rx="8" {...line} />
      <rect className="solid" x="22" y="18" width="12" height="12" rx="2.5" {...line} />
      <rect className="solid" x="38" y="18" width="12" height="12" rx="2.5" {...line} />
      <rect className="solid" x="22" y="34" width="12" height="12" rx="2.5" {...line} />
      <path d="M38 34h12v12H38zM42 40h4M16 54 48 14" {...line} />
    </>
  );
}

function questionMarks() {
  return (
    <>
      <path
        className="solid"
        d="M18 22c0-6 4.5-10 11-10s11 4 11 10c0 5-3 7-6 9s-4 4-4 7"
        {...line}
      />
      <circle cx="29" cy="46" r="2" fill="currentColor" stroke="none" />
      <path d="M40 28c0-4 3-7 7-7s7 3 7 7c0 3-2 5-4 6s-3 3-3 5" {...line} />
      <circle cx="47" cy="46" r="1.6" fill="currentColor" stroke="none" />
    </>
  );
}

function moonSleep() {
  return (
    <>
      <path className="solid" d="M36 12a18 18 0 1 0 14 30 14 14 0 1 1-14-30z" {...line} />
      <path d="M44 18l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" {...line} />
    </>
  );
}

function compliment() {
  return (
    <>
      <path
        className="solid"
        d="M12 20h28a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H28l-8 10v-10h-8a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z"
        {...line}
      />
      <path d="M20 30h16M20 36h10" {...line} />
    </>
  );
}

const marks: Record<string, () => ReactNode> = {
  "smartphone-month": phone,
  "friend-haircut": scissors,
  "pizza-year": pizza,
  "monday-forever": monday,
  "search-history": history,
  "reply-five": fiveMinutes,
  "never-traffic": jam,
  "extra-sleep": pillow,
  "fluent-morning": phrasebook,
  "awkward-silence": silence,
  "laundry-forever": shirt,
  "own-voice": voice,
  "delete-app": appIcon,
  "only-questions": questionMarks,
  "perfect-sleep": moonSleep,
  "stranger-compliment": compliment,
};

export function LotMark({ slug }: { slug: string }) {
  const draw = marks[slug];
  if (!draw) return null;
  return <Plate>{draw()}</Plate>;
}
