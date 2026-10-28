"use client";

import { useActionState } from "react";
import { submitProposal, type SubmitState } from "@/app/actions";

const initialState: SubmitState = { error: null };

export function ProposeForm() {
  const [state, action, pending] = useActionState(submitProposal, initialState);

  return (
    <form action={action} className="propose-form">
      <fieldset className="type-picks">
        <legend className="kicker">Which pile</legend>
        <label>
          <input type="radio" name="type" value="name" required />
          Name your price
        </label>
        <label>
          <input type="radio" name="type" value="worth" />
          What’s it worth
        </label>
      </fieldset>
      <label className="kicker" htmlFor="lot-title">
        The question
      </label>
      <textarea id="lot-title" name="title" required rows={3} placeholder="How much would you pay to…" />
      <label className="kicker" htmlFor="lot-deck">
        The catch
      </label>
      <textarea id="lot-deck" name="deck" required rows={3} placeholder="One line on what the deal actually is." />
      <p className="fine">A suggestion stays off the board until it is approved. The type cannot be changed later.</p>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="paddle" type="submit" disabled={pending}>
        {pending ? "Holding the lot…" : "Hold this lot"}
      </button>
    </form>
  );
}
