"use client";

import { useActionState } from "react";
import { saveTagNote, type NoteState } from "@/app/actions";
import { noteMax } from "@/lib/stamps";

const idle: NoteState = { error: null };

export function NoteForm({
  slug,
  answerId,
  note,
}: {
  slug: string;
  answerId: string;
  note: string | null;
}) {
  const [state, action, pending] = useActionState(saveTagNote, idle);

  return (
    <form action={action} className="note-form">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="answerId" value={answerId} />
      <label className="field">
        <span>Why you named this (optional)</span>
        <input
          type="text"
          name="note"
          defaultValue={note ?? ""}
          maxLength={noteMax()}
          placeholder="One plain line. No links."
          disabled={pending}
        />
      </label>
      <button type="submit" className="nav-paddle is-outline" disabled={pending}>
        {pending ? "Saving…" : note ? "Update line" : "Add a line"}
      </button>
      {state.error ? <p className="form-error">{state.error}</p> : null}
    </form>
  );
}
