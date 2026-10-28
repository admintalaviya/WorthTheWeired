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
  daily = false,
}: {
  slug: string;
  currency: string;
  symbol: string;
  currencyName: string;
  picks: number[];
  minLabel: string;
  maxLabel: string;
  versus?: string;
  daily?: boolean;
}) {
  const [state, action, pending] = useActionState(submitPrice, initialState);
  const [guess, setGuess] = useState("");
  const [amount, setAmount] = useState("");
  const [locked, setLocked] = useState(false);

  return (
    <form action={action} className="price-form">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="currency" value={currency} />
      {versus ? <input type="hidden" name="versus" value={versus} /> : null}
      {locked && guess ? <input type="hidden" name="guess" value={guess} /> : null}

      {!locked ? (
        <div className="guess-step">
          <p className="kicker">{daily ? "Lot of the day · Guess first" : "Guess the Internet’s Price"}</p>
          <p className="fine">
            Lock what you think the middle is. Then name your own price. The guess stays hidden until your tag prints.
          </p>
          <label htmlFor="guess" className="kicker">
            Your guess in {currencyName}
          </label>
          <div className="price-entry">
            <span className="entry-symbol" aria-hidden="true">
              {symbol}
            </span>
            <input
              id="guess"
              name="guessPreview"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
            />
          </div>
          <div className="picks" role="group" aria-label="Guess starting figures">
            {picks.map((pick) => {
              const pressed = guess.replace(/[\s,]/g, "") === String(pick);
              return (
                <button key={pick} type="button" aria-pressed={pressed} onClick={() => setGuess(String(pick))}>
                  {formatMoney(pick, currency)}
                </button>
              );
            })}
          </div>
          <div className="guess-actions">
            <button
              className="paddle"
              type="button"
              disabled={!guess.trim()}
              onClick={() => {
                if (guess.trim()) setLocked(true);
              }}
            >
              Lock guess & name yours
            </button>
            <button className="text-button" type="button" onClick={() => setLocked(true)}>
              Skip the guess
            </button>
          </div>
        </div>
      ) : (
        <>
          {guess ? (
            <p className="challenge-note">
              Guess locked. Now name what you would actually put.
            </p>
          ) : (
            <p className="fine">No guess. Just name your price.</p>
          )}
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
            Tags print from {minLabel} to {maxLabel}. This number is an opinion. WorthTheWeird does not pay it, charge
            it, or auction it.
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
          <button className="paddle" type="submit" disabled={pending}>
            {pending ? "Stamping your tag…" : "Reveal my result"}
          </button>
          <button
            className="text-button"
            type="button"
            onClick={() => {
              setLocked(false);
              setAmount("");
            }}
          >
            Back to the guess
          </button>
        </>
      )}
    </form>
  );
}
