import type { Question } from "./types";

/** Social-only tags for share sheets — not rendered as on-page SEO clutter. */
export function shareHashtags(question: Question): string {
  const typeTag = question.type === "name" ? "#NameYourPrice" : "#WhatsItWorth";
  return `#WorthTheWeird #InternetsPrice ${typeTag}`;
}

export function withShareHashtags(caption: string, question: Question): string {
  const tags = shareHashtags(question);
  return caption.includes("#WorthTheWeird") ? caption : `${caption.trim()} ${tags}`;
}
