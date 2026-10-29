"use client";

import { useActionState, useState } from "react";
import { submitPrice, type SubmitState } from "@/app/actions";
import { formatMoney } from "@/lib/currency";
import { priceHelpLine } from "@/lib/voice";

const initialState: SubmitState = { error: null };

export function PriceForm({
  slug,
  currency,
  symbol,
  picks,
  minLabel,
  versus,
}: {
  slug: string;
  currency: string;
  symbol: string;
  picks: number[];
  minLabel: string;
  versus?: string;
}) {
  const [state, action, pending] = useActionState(submitPrice, initialState);
  const [amount, setAmount] = useState("");

  return (
    <form action={action} className="price-form">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="currency" value={currency} />
      {versus ? <input type="hidden" name="versus" value={versus} /> : null}

      <label htmlFor="price" className="kicker">
        Your price · {currency}
      </label>
      <div className="price-entry">
        <span className="entry-symbol" aria-hidden="true">
          {symbol}
        </span>
        <input
          id="price"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          aria-describedby="price-help"
          required
        />
      </div>
      <p id="price-help" className="fine">
        {priceHelpLine(minLabel)}
      </p>
      <div className="picks" role="group" aria-label="Starting figures">
        {picks.map((pick) => {
          const pressed = amount.replace(/[\s,]/g, "") === String(pick);
          return (
            <button key={pick} type="button" aria-pressed={pressed} onClick={() => setAmount(String(pick))}>
              {formatMoney(pick, currency)}
            </button>
          );
        })}
      </div>
      <label htmlFor="note" className="kicker">
        Why (optional)
      </label>
      <input
        id="note"
        name="note"
        type="text"
        maxLength={120}
        autoComplete="off"
        placeholder="One plain line. No links."
        className="note-input"
      />
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="paddle stamp-paddle" type="submit" disabled={pending}>
        {pending ? "Stamping your tag…" : "Stamp my price"}
      </button>
    </form>
  );
}
