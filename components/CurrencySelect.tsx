"use client";

import { setCurrency } from "@/app/actions";
import { currencySymbol } from "@/lib/currency";

export function CurrencySelect({ current, codes }: { current: string; codes: string[] }) {
  return (
    <form action={setCurrency} className="currency-form">
      <label className="sr" htmlFor="currency">
        Currency
      </label>
      <select
        id="currency"
        name="currency"
        key={current}
        defaultValue={current}
        aria-label={`Currency, ${current}`}
        onChange={(event) => {
          event.currentTarget.form?.requestSubmit();
        }}
      >
        {codes.map((code) => (
          <option key={code} value={code}>
            {code} {currencySymbol(code)}
          </option>
        ))}
      </select>
      <button type="submit" className="currency-set">
        Set currency
      </button>
    </form>
  );
}
