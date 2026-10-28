"use client";

import { useActionState } from "react";
import { reviewLot, type ReviewState } from "@/app/actions";
import type { Proposal } from "@/lib/types";

const initialState: ReviewState = { error: null };

export function DeskCard({ proposal }: { proposal: Proposal }) {
  const [state, action, pending] = useActionState(reviewLot, initialState);

  return (
    <form action={action} className="desk-lot">
      <input type="hidden" name="id" value={proposal.id} />
      <p className="stamp">{proposal.type === "name" ? "Name your price" : "What’s it worth"}</p>
      <h2>{proposal.title}</h2>
      <p>{proposal.deck}</p>
      <label className="kicker" htmlFor={`middle-${proposal.id}`}>
        Opening middle, USD
      </label>
      <input id={`middle-${proposal.id}`} name="middle" inputMode="decimal" autoComplete="off" placeholder="100" />
      <p className="fine">This prints the opening lot. The person who proposed the question does not choose it.</p>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="desk-actions">
        <button className="paddle" type="submit" name="intent" value="approve" disabled={pending}>
          {pending ? "Stamping…" : "Put it on the board"}
        </button>
        <button className="text-button" type="submit" name="intent" value="reject" disabled={pending}>
          Leave it off
        </button>
      </div>
    </form>
  );
}
