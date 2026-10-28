import { stampTag } from "@/app/actions";
import { STAMP_KINDS, STAMP_LABEL } from "@/lib/stamps";
import type { StampKind } from "@/lib/types";

export function StampBar({
  slug,
  answerId,
  versus,
  counts,
  yours,
  total,
}: {
  slug: string;
  answerId: string;
  versus?: string;
  counts: Record<StampKind, number>;
  yours: StampKind | null;
  total: number;
}) {
  return (
    <section className="stamp-bar" aria-label="Tag stamps">
      <p className="kicker">Stamp this tag</p>
      <p className="fine">One stamp per person. Not points. Not a vote on the Internet’s Price.</p>
      <div className="stamp-row" role="group">
        {STAMP_KINDS.map((kind) => (
          <form key={kind} action={stampTag}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="answerId" value={answerId} />
            <input type="hidden" name="stamp" value={kind} />
            {versus ? <input type="hidden" name="versus" value={versus} /> : null}
            <button
              type="submit"
              className={`stamp-chip${yours === kind ? " is-yours" : ""}`}
              aria-pressed={yours === kind}
            >
              <span>{STAMP_LABEL[kind]}</span>
              <span className="mono">{counts[kind]}</span>
            </button>
          </form>
        ))}
      </div>
      {total > 0 ? <p className="figure-note mono">{total} stamps on this tag</p> : null}
    </section>
  );
}
