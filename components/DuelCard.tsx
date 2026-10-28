import { formatMoney } from "@/lib/currency";
import { pairLine } from "@/lib/voice";
import type { Answer, QuestionType } from "@/lib/types";

export function DuelCard({
  type,
  mine,
  them,
}: {
  type: QuestionType;
  mine: Answer;
  them: Answer;
}) {
  return (
    <aside className="duel-card">
      <p className="kicker">The duel</p>
      <div className="duel-figures">
        <div>
          <p className="kicker">They named</p>
          <p className="price-figure">{formatMoney(them.amount, them.currency)}</p>
        </div>
        <div>
          <p className="kicker">You named</p>
          <p className="price-figure">{formatMoney(mine.amount, mine.currency)}</p>
        </div>
      </div>
      <p className="duel-verdict">{pairLine(type, mine.amountUsd, them.amountUsd)}</p>
    </aside>
  );
}
