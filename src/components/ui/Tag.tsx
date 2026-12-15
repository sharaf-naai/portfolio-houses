import type { ReactNode } from "react";

/** Small square-ish label (8px radius), e.g. availability. */
export default function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-tag bg-bg px-2.5 py-1 text-small text-ink-soft ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-moss" />
      {children}
    </span>
  );
}
