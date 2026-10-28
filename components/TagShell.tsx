import type { ReactNode } from "react";

export function TagShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`tag ${className ?? ""}`}>
      <span className="tag-notch" aria-hidden="true" />
      <span className="tag-hole" aria-hidden="true" />
      <span className="tag-perf" aria-hidden="true" />
      <div className="tag-content">{children}</div>
    </div>
  );
}
