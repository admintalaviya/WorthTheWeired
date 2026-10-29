import { formatMoney } from "@/lib/currency";
import type { Answer, QuestionType } from "@/lib/types";

export function ChallengeBanner({
  them,
  type,
}: {
  them: Answer;
  type: QuestionType;
}) {
  const theirs = formatMoney(them.amount, them.currency);
  return (
    <aside className="duel-banner stamp-in">
      <p className="kicker">A challenge</p>
      <p className="duel-line">They named {theirs}.</p>
      <p className="duel-sub">
        {type === "name"
          ? "Name your price. The two tags print together."
          : "Say what it’s worth. The two tags print together."}
      </p>
    </aside>
  );
}
