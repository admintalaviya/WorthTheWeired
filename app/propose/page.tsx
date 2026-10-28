import type { Metadata } from "next";
import Link from "next/link";
import { ProposeForm } from "@/components/ProposeForm";
import { sessionId } from "@/lib/session";
import { proposals } from "@/lib/store";

export const metadata: Metadata = {
  title: "Propose a lot",
  description: "Suggest a hypothetical price question. It stays off the board until it is approved.",
};

export default async function ProposePage() {
  const sid = await sessionId();
  const mine = (await proposals())
    .filter((proposal) => proposal.sessionId === sid)
    .slice(-5)
    .reverse();

  return (
    <article className="question-page">
      <p className="eyebrow">A new lot</p>
      <h1>Propose a lot</h1>
      <p className="deck">
        One question, one pile. It is held for the board. It is not public, and nobody is paid for it.
      </p>
      {mine.length > 0 ? (
        <ul className="mine-lots">
          {mine.map((proposal) => (
            <li key={proposal.id}>
              {proposal.status === "approved" && proposal.slug ? (
                <Link href={`/q/${proposal.slug}`}>{proposal.title}</Link>
              ) : (
                <Link href={`/propose/${proposal.id}`}>{proposal.title}</Link>
              )}
              <span className="mono">
                {proposal.status === "approved"
                  ? `Lot ${proposal.lot}`
                  : proposal.status === "rejected"
                    ? "Left off"
                    : "Held"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <ProposeForm />
    </article>
  );
}
