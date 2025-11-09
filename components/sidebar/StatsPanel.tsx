"use client";

import { cn } from "@/lib/cn";

interface StatsPanelProps {
  label: string;
  value: number;
  total: number;
  percent: number;
  tone: "rose" | "amber";
}

export default function StatsPanel({ label, value, total, percent, tone }: StatsPanelProps) {
  const colors =
    tone === "rose"
      ? {
          bar: "var(--accent-red)",
          text: "var(--accent-red)",
          bg: "rgba(181, 74, 57, 0.15)",
          icon: "🔴",
        }
      : {
          bar: "var(--accent-gold)",
          text: "var(--accent-gold)",
          bg: "rgba(202, 158, 78, 0.15)",
          icon: "✨",
        };

  return (
    <div
      className="p-4"
      style={{
        borderRadius: "var(--r-row)",
        background: `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-1)`,
        border: "1px solid var(--keyline)",
        boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{colors.icon}</span>
          <p
            className="font-semibold text-[var(--ink-primary)]"
            style={{
              fontSize: "var(--fz-body)",
              lineHeight: "var(--lh-body)",
              textShadow: "0 1px 0 rgba(0,0,0,0.5)",
            }}
          >
            {label}
          </p>
        </div>
        <p
          className={cn("font-bold tabular-nums")}
          style={{
            fontSize: "var(--fz-section)",
            lineHeight: "var(--lh-section)",
            color: colors.text,
            textShadow: "0 1px 0 rgba(0,0,0,0.5)",
          }}
        >
          {value}/{total}
        </p>
      </div>
      <div
        className="h-3 overflow-hidden"
        style={{
          borderRadius: "var(--r-pill)",
          background: colors.bg,
          boxShadow: "0 1px 0 var(--hairline) inset",
        }}
      >
        <div
          className={cn("h-full transition-all")}
          style={{
            width: `${percent}%`,
            background: `linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.18) 40%, transparent 40%), ${colors.bar}`,
            borderRadius: "var(--r-pill)",
            boxShadow: "var(--sh-l1)",
            transitionDuration: "var(--dur-slow)",
            transitionTimingFunction: "var(--ease)",
          }}
        />
      </div>
      <p
        className={cn("font-bold mt-2 tabular-nums")}
        style={{
          fontSize: "var(--fz-small)",
          lineHeight: "var(--lh-small)",
          color: colors.text,
        }}
      >
        {percent}%
      </p>
    </div>
  );
}
