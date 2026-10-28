import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { sessionId } from "@/lib/session";
import { proposals } from "@/lib/store";

export const metadata: Metadata = {
  title: "Held for the board",
  description: "This lot is not public yet.",
};

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = (await proposals()).find((item) => item.id === id);
  if (!proposal) notFound();
  if (proposal.status === "approved" && proposal.slug) redirect(`/q/${proposal.slug}`);

  const sid = await sessionId();
  if (proposal.sessionId !== sid) notFound();

  return (
    <article className="question-page">
      <p className="eyebrow">{proposal.status === "rejected" ? "Left off the board" : "Held for the board"}</p>
      <h1>{proposal.title}</h1>
      <p className="deck">{proposal.deck}</p>
      <p>
        {proposal.status === "rejected"
          ? "This one stayed off the board."
          : "It is not public. The type stays as you wrote it. The opening middle is set at the desk, not here."}
      </p>
      <p className="fine">
        <Link className="text-link" href="/explore">
          Back to the board
        </Link>
      </p>
    </article>
  );
}
