import { clsx } from "clsx";
import type { ReactNode } from "react";

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("surface p-5", className)}>
      {title ? <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-steel">{title}</h2> : null}
      {children}
    </section>
  );
}
