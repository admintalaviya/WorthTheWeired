import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DeskCard } from "@/components/DeskCard";
import { unlockDesk } from "@/app/actions";
import { deskSecret, keysMatch } from "@/lib/desk";
import { proposals, usingDatabase } from "@/lib/store";

export const metadata: Metadata = {
  title: "The desk",
  robots: { index: false, follow: false },
};

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string | string[]; printed?: string | string[]; left?: string | string[] }>;
}) {
  const secret = deskSecret();
  const params = await searchParams;
  const denied = firstParam(params.denied) === "1";
  const printed = firstParam(params.printed);
  const left = firstParam(params.left) === "1";

  if (!secret) {
    return (
      <article className="question-page">
        <p className="eyebrow">The desk</p>
        <h1>The desk is closed.</h1>
        <p className="deck">Set REVIEW_SECRET in the environment, then open this page again.</p>
      </article>
    );
  }

  const jar = await cookies();
  const open = keysMatch(jar.get("wtw_desk")?.value ?? "", secret);
  if (!open) {
    return (
      <article className="question-page">
        <p className="eyebrow">The desk</p>
        <h1>Open the desk</h1>
        <p className="deck">This key is not an account. It only opens the pile of lots waiting to be printed.</p>
        <form action={unlockDesk} className="propose-form">
          <label className="kicker" htmlFor="desk-key">
            Desk key
          </label>
          <input id="desk-key" name="key" type="password" autoComplete="off" required />
          {denied ? (
            <p className="form-error" role="alert">
              That key does not open the desk.
            </p>
          ) : null}
          <button className="paddle" type="submit">
            Open the desk
          </button>
        </form>
      </article>
    );
  }

  const waiting = (await proposals()).filter((proposal) => proposal.status === "pending");

  return (
    <article className="question-page">
      <p className="eyebrow">The desk</p>
      <h1>{waiting.length === 0 ? "Nothing is waiting." : "Lots waiting"}</h1>
      <p className="fine">{usingDatabase() ? "Writing to Neon." : "Writing on this machine, until DATABASE_URL is set."}</p>
      {printed ? <p className="challenge-note">Lot {printed} is on the board.</p> : null}
      {left ? <p className="challenge-note">Left off the board.</p> : null}
      {waiting.map((proposal) => (
        <DeskCard key={proposal.id} proposal={proposal} />
      ))}
    </article>
  );
}
