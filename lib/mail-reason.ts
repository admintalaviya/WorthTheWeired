/** Safe copy for visitors. Never includes Resend payloads or account emails. */
export function mailFailureReason(detail: string): string {
  const lower = detail.toLowerCase();
  if (lower.includes("testing emails") || lower.includes("own email address")) {
    return "Mail did not leave. Until a domain is verified with Resend, mail only reaches the Resend account inbox. Use the link on this page, or sign in with that inbox.";
  }
  return "Mail did not leave. Use the link on this page, or try again in a moment.";
}
