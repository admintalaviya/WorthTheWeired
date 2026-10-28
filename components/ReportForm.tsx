"use client";

import { useActionState } from "react";
import { submitReport, type SubmitState } from "@/app/actions";
import { reportReasons } from "@/lib/reports";

const initialState: SubmitState = { error: null };

export function ReportForm({
  slug,
  answerId,
  versus,
}: {
  slug: string;
  answerId?: string;
  versus?: string;
}) {
  const [state, action, pending] = useActionState(submitReport, initialState);
  const target = answerId ? "tag" : "lot";

  return (
    <details className="report-form" {...(state.error ? { open: true } : {})}>
      <summary>{target === "tag" ? "Report this tag" : "Report this lot"}</summary>
      <form action={action}>
        <input type="hidden" name="slug" value={slug} />
        {answerId ? <input type="hidden" name="answerId" value={answerId} /> : null}
        {versus ? <input type="hidden" name="versus" value={versus} /> : null}
        <fieldset className="type-picks">
          <legend className="kicker">Why</legend>
          {reportReasons.map((reason) => (
            <label key={reason.id}>
              <input type="radio" name="reason" value={reason.id} required />
              {reason.label}
            </label>
          ))}
        </fieldset>
        <p className="fine">A report goes to the desk. It does not take the {target} down.</p>
        {state.error ? (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        ) : null}
        <button className="text-button" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send to the desk"}
        </button>
      </form>
    </details>
  );
}
