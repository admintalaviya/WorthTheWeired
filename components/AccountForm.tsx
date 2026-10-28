"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { requestMagicLink, saveHandle, signOutAccount, type AccountState } from "@/app/actions";
import type { User } from "@/lib/types";

const idle: AccountState = { error: null, sent: false, link: null, note: null };

export function SignInForm() {
  const [state, action, pending] = useActionState(requestMagicLink, idle);

  return (
    <form action={action} className="account-form">
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          disabled={pending}
        />
      </label>
      <button type="submit" className="paddle" disabled={pending}>
        {pending ? "Sending…" : "Email me a link"}
      </button>
      {state.error ? <p className="form-error">{state.error}</p> : null}
      {state.note ? <p className="account-note">{state.note}</p> : null}
      {state.link ? (
        <p className="account-link-box">
          <a href={state.link}>Open the sign-in link</a>
        </p>
      ) : null}
    </form>
  );
}

export function HandleForm({ user }: { user: User }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveHandle, idle);

  useEffect(() => {
    if (state.note && !state.error) router.refresh();
  }, [state.note, state.error, router]);

  return (
    <div className="account-panel">
      <p className="account-email mono">{user.email}</p>
      <form action={action} className="account-form">
        <label className="field">
          <span>Handle (optional)</span>
          <input
            type="text"
            name="handle"
            defaultValue={user.handle ?? ""}
            autoComplete="username"
            placeholder="leave blank to stay unnamed"
            maxLength={20}
            disabled={pending}
          />
        </label>
        <p className="field-hint">3–20 characters. Starts with a letter. Letters, numbers, underscore.</p>
        <button type="submit" className="paddle" disabled={pending}>
          {pending ? "Saving…" : "Save handle"}
        </button>
        {state.error ? <p className="form-error">{state.error}</p> : null}
        {state.note ? <p className="account-note">{state.note}</p> : null}
      </form>
      {user.handle ? (
        <p className="account-profile-link">
          Public page:{" "}
          <a className="text-link" href={`/u/${user.handle}`}>
            /u/{user.handle}
          </a>
        </p>
      ) : null}
      <form action={signOutAccount}>
        <button type="submit" className="nav-paddle is-outline">
          Sign out
        </button>
      </form>
    </div>
  );
}
