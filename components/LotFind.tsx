"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function LotFind() {
  const router = useRouter();
  const query = useSearchParams().get("q") ?? "";

  return (
    <form
      key={query}
      role="search"
      className="lot-find"
      action="/explore"
      method="get"
      onSubmit={(event) => {
        const next = String(new FormData(event.currentTarget).get("q") ?? "").trim();
        if (next) return;
        event.preventDefault();
        router.push("/explore");
      }}
    >
      <label htmlFor="lot-query">Find a lot</label>
      <input
        id="lot-query"
        name="q"
        defaultValue={query}
        placeholder="Pizza, traffic, or lot 07"
        autoComplete="off"
        enterKeyHint="search"
      />
      <button type="submit">Find</button>
    </form>
  );
}
