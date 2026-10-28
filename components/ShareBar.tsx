"use client";

import { useState } from "react";

export function ShareBar({ cardPath, text }: { cardPath: string; text: string }) {
  const [note, setNote] = useState<string | null>(null);

  async function challenge() {
    const url = new URL(cardPath, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: "WorthTheWeird", text, url });
        setNote(null);
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copy(`${text} ${url}`, "Tag copied. Send it to someone who will argue.");
  }

  async function copyCard() {
    const url = new URL(cardPath, window.location.origin).toString();
    await copy(`${text} ${url}`, "Your tag is copied.");
  }

  async function copy(value: string, success: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNote(success);
    } catch {
      setNote("Copy didn’t land. Select the address in the bar.");
    }
  }

  return (
    <div className="share-row">
      <button type="button" className="paddle" onClick={challenge}>
        Challenge a friend
      </button>
      <button type="button" className="text-button" onClick={copyCard}>
        Copy this tag
      </button>
      {note ? (
        <p className="share-note" role="status">
          {note}
        </p>
      ) : null}
    </div>
  );
}
