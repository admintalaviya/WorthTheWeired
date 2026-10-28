import { HOUSE_COLS, HOUSE_MIDDLE_ROW, HOUSE_ROWS, houseLine, seatIndex } from "@/lib/house";

function Seat({ marked }: { marked: boolean }) {
  return (
    <span className={marked ? "house-seat-wrap is-here" : "house-seat-wrap"}>
      <span className="house-seat-slip" aria-hidden="true" />
      <span className="house-seat" />
    </span>
  );
}

export function House({
  lowerPercent,
  yours,
  alone,
  className,
}: {
  lowerPercent: number;
  yours: boolean;
  alone: boolean;
  className?: string;
}) {
  const here = seatIndex(lowerPercent, alone);
  const rows = Array.from({ length: HOUSE_ROWS }, (_, row) =>
    Array.from({ length: HOUSE_COLS }, (_, column) => row * HOUSE_COLS + column),
  );

  return (
    <figure
      className={className ? `house ${className}` : "house"}
      aria-label={
        yours
          ? "Where you sit. Lighter tags are in front. The Internet is the middle row."
          : "Where they sit. Lighter tags are in front. The Internet is the middle row."
      }
    >
      <figcaption>Lighter tags</figcaption>
      <div className="house-rows">
        {rows.map((row, rowIndex) => (
          <div className="house-row" key={row[0]}>
            {row.slice(0, HOUSE_COLS / 2).map((seat) => (
              <Seat key={seat} marked={seat === here} />
            ))}
            <span className="house-aisle">
              {rowIndex === HOUSE_MIDDLE_ROW ? <span className="house-internet">The Internet</span> : null}
            </span>
            {row.slice(HOUSE_COLS / 2).map((seat) => (
              <Seat key={seat} marked={seat === here} />
            ))}
          </div>
        ))}
      </div>
      <p>Heavier tags</p>
      <p className="house-line">{houseLine(lowerPercent, alone, yours)}</p>
    </figure>
  );
}
