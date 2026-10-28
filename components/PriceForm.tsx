"use client";

import { useActionState, useState } from "react";
import { submitPrice, type SubmitState } from "@/app/actions";
import { formatMoney } from "@/lib/currency";

const initialState: SubmitState = { error: null };

export function PriceForm({
  slug,
  currency,
  symbol,
  currencyName,
  picks,
  minLabel,
  maxLabel,
  versus,
}: {
  slug: string;
  currency: string;
  symbol: string;
  currencyName: string;
  picks: number[];
  minLabel: string;
  maxLabel: string;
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
        Your price in {currencyName}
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
        Tags print from {minLabel} to {maxLabel}. This number is an opinion. WorthTheWeird does not pay it, charge it,
        or auction it.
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
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="paddle" type="submit" disabled={pending}>
        {pending ? "Stamping your tag…" : "Reveal my result"}
      </button>
    </form>
  );
}
