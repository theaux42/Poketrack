"use client";

import { cn } from "@/lib/cn";

interface ModeToggleProps {
  isShinyMode: boolean;
  onToggle: (value: boolean) => void;
  standardLabel: string;
  shinyLabel: string;
  caption: string;
  heading: string;
  label: string;
}

export default function ModeToggle({
  isShinyMode,
  onToggle,
  standardLabel,
  shinyLabel,
  caption,
  heading,
  label,
}: ModeToggleProps) {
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
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p
              className="text-[var(--ink-muted)] uppercase tracking-wider font-bold"
              style={{
                fontSize: "var(--fz-micro)",
                lineHeight: "var(--lh-micro)",
                letterSpacing: "var(--ls-labels)",
              }}
            >
              {label}
            </p>
            <p
              className="text-[var(--ink-primary)] font-bold mt-0.5"
              style={{
                fontSize: "var(--fz-body)",
                lineHeight: "var(--lh-body)",
                textShadow: "0 1px 0 rgba(0,0,0,0.5)",
              }}
            >
              {heading}
            </p>
          </div>
        </div>

        {/* Segmented switcher */}
        <div
          className="relative inline-flex items-center p-1 w-full"
          style={{
            borderRadius: "var(--r-chip)",
            background: `var(--bg-elev-1)`,
            border: "1px solid var(--keyline)",
            boxShadow: "0 1px 0 var(--hairline) inset",
          }}
        >
          <button
            type="button"
            onClick={() => onToggle(false)}
            className={cn(
              "relative z-10 flex-1 px-4 py-2.5 text-sm font-bold transition-all",
              !isShinyMode && "text-[var(--ink-primary)]",
              isShinyMode && "text-[var(--ink-muted)]",
            )}
            style={{
              borderRadius: "var(--r-chip)",
              background: !isShinyMode
                ? `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, var(--accent-teal) 100%)`
                : "transparent",
              boxShadow: !isShinyMode ? "var(--sh-l2)" : "none",
              transitionDuration: "var(--dur-med)",
              transitionTimingFunction: "var(--ease)",
              fontSize: "var(--fz-small)",
              lineHeight: "var(--lh-small)",
            }}
          >
            <span className="flex items-center justify-center gap-1.5">
              <span>🔴</span>
              <span>{standardLabel}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => onToggle(true)}
            className={cn(
              "relative z-10 flex-1 px-4 py-2.5 text-sm font-bold transition-all",
              isShinyMode && "text-[var(--bg-deep-1)]",
              !isShinyMode && "text-[var(--ink-muted)]",
            )}
            style={{
              borderRadius: "var(--r-chip)",
              background: isShinyMode
                ? `linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-amber) 100%)`
                : "transparent",
              boxShadow: isShinyMode ? "var(--sh-l2)" : "none",
              transitionDuration: "var(--dur-med)",
              transitionTimingFunction: "var(--ease)",
              fontSize: "var(--fz-small)",
              lineHeight: "var(--lh-small)",
            }}
          >
            <span className="flex items-center justify-center gap-1.5">
              <span>✨</span>
              <span>{shinyLabel}</span>
            </span>
          </button>
        </div>

        <p
          className="text-[var(--ink-muted)]"
          style={{
            fontSize: "var(--fz-micro)",
            lineHeight: "var(--lh-micro)",
          }}
        >
          {caption}
        </p>
      </div>
    </div>
  );
}
