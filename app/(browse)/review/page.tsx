import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { DeskCard } from "@/components/DeskCard";
import { seenReport, unlockDesk } from "@/app/actions";
import { findQuestion } from "@/lib/catalog";
import { deskSecret, keysMatch } from "@/lib/desk";
import { reasonLabel } from "@/lib/reports";
import { proposals, reports, usingDatabase, visitorAnswers } from "@/lib/store";
import { watchFlags } from "@/lib/watch";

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
  searchParams: Promise<{
    denied?: string | string[];
    printed?: string | string[];
    mail?: string | string[];
    left?: string | string[];
    cleared?: string | string[];
  }>;
}) {
  const secret = deskSecret();
  const params = await searchParams;
  const denied = firstParam(params.denied) === "1";
  const printed = firstParam(params.printed);
  const mail = firstParam(params.mail);
  const left = firstParam(params.left) === "1";
  const cleared = firstParam(params.cleared) === "1";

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
  const openReports = (await reports()).filter((report) => report.status === "open");
  const titled = await Promise.all(
    openReports.map(async (report) => ({ report, question: await findQuestion(report.questionSlug) })),
  );
  const flags = watchFlags(await visitorAnswers());

  return (
    <article className="question-page">
      <p className="eyebrow">The desk</p>
      <h1>{waiting.length === 0 ? "No lots are waiting." : "Lots waiting"}</h1>
      <p className="fine">{usingDatabase() ? "Writing to Neon." : "Writing on this machine, until DATABASE_URL is set."}</p>
      {printed ? (
        <p className="challenge-note">
          Lot {printed} is on the board.
          {mail === "sent"
            ? " The proposer was emailed."
            : mail === "unset"
              ? " Mail is not set, so no email left."
              : mail === "fail"
                ? " The print email did not leave."
                : mail === "skip"
                  ? " No account on that proposal — no email."
                  : ""}
        </p>
      ) : null}
      {left ? <p className="challenge-note">Left off the board.</p> : null}
      {waiting.map((proposal) => (
        <DeskCard key={proposal.id} proposal={proposal} />
      ))}
      <h2 className="desk-heading">Watch</h2>
      {flags.length === 0 ? (
        <p className="deck">No burst or identical-stamp flags right now.</p>
      ) : (
        <ul className="desk-watch">
          {flags.map((flag) =>
            flag.kind === "burst" ? (
              <li key={`burst-${flag.sessionId}`}>
                <span className="stamp">Burst</span>
                Session {flag.sessionId.slice(0, 8)}… stamped {flag.count} tags in {flag.windowMinutes} minutes.
              </li>
            ) : (
              <li key={`identical-${flag.questionSlug}-${flag.amountUsd}`}>
                <span className="stamp">Identical</span>
                <Link className="text-link" href={`/q/${flag.questionSlug}`}>
                  {flag.questionSlug}
                </Link>
                : {flag.sessionCount} sessions named about ${flag.amountUsd.toLocaleString("en-US")} in the last hour (
                {flag.count} tags).
              </li>
            ),
          )}
        </ul>
      )}
      <h2 className="desk-heading">Reports</h2>
      {cleared ? <p className="challenge-note">Seen. It stays on the board.</p> : null}
      {titled.length === 0 ? <p className="deck">Nothing has been reported.</p> : null}
      {titled.map(({ report, question }) => (
        <section className="desk-lot" key={report.id}>
          <p className="stamp">{report.answerId ? "A tag" : "A lot"}</p>
          <h2>{question ? question.title : report.questionSlug}</h2>
          <p>{reasonLabel(report.reason)}</p>
          <p className="fine">
            <Link className="text-link" href={report.answerId ? `/q/${report.questionSlug}/card/${report.answerId}` : `/q/${report.questionSlug}`}>
              Open it
            </Link>
          </p>
          <form action={seenReport}>
            <input type="hidden" name="id" value={report.id} />
            <button className="text-button" type="submit">
              Seen. It stays.
            </button>
          </form>
        </section>
      ))}
    </article>
  );
}
