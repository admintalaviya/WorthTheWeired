export function Misprint({ text }: { text: string }) {
  return (
    <span className="misprint">
      <span className="misprint-offset" aria-hidden="true">
        {text}
      </span>
      <span className="misprint-ink">{text}</span>
    </span>
  );
}
