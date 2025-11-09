"use client";

import { cn } from "@/lib/cn";

interface SidebarSectionProps {
  title?: string;
  caption?: string;
  children: React.ReactNode;
  className?: string;
}

export default function SidebarSection({ title, caption, children, className }: SidebarSectionProps) {
  return (
    <section
      className={cn(className)}
      style={{
        borderRadius: "var(--r-card)",
        background: `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-2)`,
        border: "1px solid var(--keyline)",
        boxShadow: "var(--sh-l2)",
        padding: "16px",
      }}
    >
      {title && (
        <h3
          className="font-bold text-[var(--ink-primary)]"
          style={{
            fontSize: "var(--fz-section)",
            lineHeight: "var(--lh-section)",
            textShadow: "0 1px 0 rgba(0,0,0,0.5)",
          }}
        >
          {title}
        </h3>
      )}
      {caption && (
        <p
          className="text-[var(--ink-muted)] mt-1"
          style={{
            fontSize: "var(--fz-micro)",
            lineHeight: "var(--lh-micro)",
          }}
        >
          {caption}
        </p>
      )}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
