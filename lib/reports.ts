export const reportReasons = [
  { id: "stuffed", label: "This looks stuffed." },
  { id: "off", label: "This is not about the question." },
  { id: "pull", label: "This lot should leave the board." },
] as const;

export type ReportReason = (typeof reportReasons)[number]["id"];

export function isReportReason(value: string): value is ReportReason {
  return reportReasons.some((reason) => reason.id === value);
}

export function reasonLabel(id: ReportReason): string {
  return reportReasons.find((reason) => reason.id === id)?.label ?? id;
}
