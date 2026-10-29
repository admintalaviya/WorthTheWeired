import { mailFailureReason } from "./mail-reason";
import { siteOrigin, siteUrl } from "./site";

export type MailResult = { sent: true } | { sent: false; reason: string; link?: string };
export { mailFailureReason } from "./mail-reason";

export function magicLinkUrl(token: string): string {
  return `${siteOrigin()}/account/verify?token=${encodeURIComponent(token)}`;
}

export function lotUrl(slug: string): string {
  return siteUrl(`/q/${encodeURIComponent(slug)}`);
}

async function sendEmail(to: string, subject: string, text: string): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim() || "WorthTheWeird <onboarding@resend.dev>";
  if (!key) {
    return { sent: false, reason: "Mail is not set." };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("Resend send failed", response.status, detail.slice(0, 400));
    return { sent: false, reason: mailFailureReason(detail) };
  }
  return { sent: true };
}

/** Sends via Resend when RESEND_API_KEY is set. Otherwise returns the link for the page to show. */
export async function sendMagicLink(email: string, token: string): Promise<MailResult & { link: string }> {
  const link = magicLinkUrl(token);
  const result = await sendEmail(
    email,
    "Your WorthTheWeird link",
    `Open this link to sign in. It expires in 20 minutes.\n\n${link}\n\nIf you did not ask for this, ignore the message.`,
  );
  if (result.sent) return { sent: true, link };
  return {
    sent: false,
    link,
    reason: result.reason.includes("Mail is not set")
      ? "Mail is not set. Use this link on this machine."
      : result.reason,
  };
}

export async function sendLotPrinted(
  email: string,
  lot: { title: string; lot: string; slug: string },
): Promise<MailResult & { link: string }> {
  const link = lotUrl(lot.slug);
  const result = await sendEmail(
    email,
    `Lot ${lot.lot} is on the board`,
    `Your proposed lot is printed.\n\n${lot.title}\nLot ${lot.lot}\n${link}\n\nIt is still a hypothetical price question. Nothing is for sale.`,
  );
  if (result.sent) return { sent: true, link };
  return { sent: false, link, reason: result.reason };
}
