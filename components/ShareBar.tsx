"use client";

import { useState } from "react";

export function ShareBar({
  cardPath,
  storyPath,
  text,
  showChallenge = true,
  showTools = true,
  challengeClassName = "paddle",
}: {
  cardPath: string;
  storyPath: string;
  text: string;
  showChallenge?: boolean;
  showTools?: boolean;
  challengeClassName?: string;
}) {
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

  async function saveStory() {
    const url = new URL(storyPath, window.location.origin).toString();
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("missing");
      const blob = await response.blob();
      const file = new File([blob], "worththeweird-story.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "WorthTheWeird", text });
          setNote(null);
          return;
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
        }
      }
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "worththeweird-story.png";
      link.click();
      URL.revokeObjectURL(objectUrl);
      setNote("Story card saved. Drop it on WhatsApp or Instagram.");
    } catch {
      setNote("The story card did not print. Try again in a moment.");
    }
  }

  async function copy(value: string, success: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      setNote("Copy didn’t land. Select the address in the bar.");
      return;
    }
    setNote(success);
  }

  return (
    <div className="share-row">
      {showChallenge ? (
        <button type="button" className={challengeClassName} onClick={challenge}>
          Challenge a friend
        </button>
      ) : null}
      {showTools ? (
        <>
          <button type="button" className="nav-paddle is-outline" onClick={saveStory}>
            Save story card
          </button>
          <button type="button" className="text-button" onClick={copyCard}>
            Copy this tag
          </button>
        </>
      ) : null}
      {note ? (
        <p className="share-note" role="status">
          {note}
        </p>
      ) : null}
    </div>
  );
}
