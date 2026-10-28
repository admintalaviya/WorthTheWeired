import Link from "next/link";
import { typeLabel } from "@/lib/questions";
import type { Question } from "@/lib/types";
import { LotMark } from "./LotMark";
import { TagShell } from "./TagShell";

export function PriceTag({
  question,
  count,
  featured = false,
}: {
  question: Question;
  count: number;
  featured?: boolean;
}) {
  return (
    <Link href={`/q/${question.slug}`} className={`tag-link ${featured ? "is-feature" : ""}`}>
      <TagShell>
        <div className="lot-head">
          <div className="lot-row">
            <span className="mono">Lot {question.lot}</span>
            <span className="stamp">{typeLabel(question.type)}</span>
          </div>
          <LotMark slug={question.slug} />
        </div>
        <p className="tag-title">{question.title}</p>
        <p className="tag-meta mono">{count} prices named</p>
      </TagShell>
    </Link>
  );
}
