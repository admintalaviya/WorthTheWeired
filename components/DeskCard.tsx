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
      <fieldset className="type-picks">
        <legend className="kicker">Pile</legend>
        <label>
          <input type="radio" name="type" value="name" defaultChecked={proposal.type === "name"} required />
          Name your price
        </label>
        <label>
          <input type="radio" name="type" value="worth" defaultChecked={proposal.type === "worth"} required />
          What’s it worth
        </label>
      </fieldset>
      <label className="kicker" htmlFor={`title-${proposal.id}`}>
        Question
      </label>
      <input
        id={`title-${proposal.id}`}
        name="title"
        type="text"
        defaultValue={proposal.title}
        required
        maxLength={160}
        autoComplete="off"
      />
      <label className="kicker" htmlFor={`deck-${proposal.id}`}>
        Catch
      </label>
      <input
        id={`deck-${proposal.id}`}
        name="deck"
        type="text"
        defaultValue={proposal.deck}
        required
        maxLength={200}
        autoComplete="off"
      />
      <label className="kicker" htmlFor={`middle-${proposal.id}`}>
        Opening middle, USD
      </label>
      <input id={`middle-${proposal.id}`} name="middle" inputMode="decimal" autoComplete="off" placeholder="100" />
      <p className="fine">Fix the pile and the wording before it prints. The proposer does not choose the opening middle.</p>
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
