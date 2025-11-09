"use client";

import Image from "next/image";
import { useEffect } from "react";

import TypeBadge from "@/components/pokemon/TypeBadge";
import { cn } from "@/lib/cn";
import { fetchImageAsDataUrl } from "@/lib/images";
import type { LanguageKey, TRANSLATIONS } from "@/lib/i18n";
import type { TrackerEntryState } from "@/types/tracker";
import type { PokemonWithMetadata } from "@/types/pokemon";

interface PokemonCardProps {
  entry: PokemonWithMetadata;
  state?: TrackerEntryState;
  isShinyMode: boolean;
  onToggle: (id: number) => void;
  language: LanguageKey;
  strings: (typeof TRANSLATIONS)[LanguageKey];
  typeLabels: Record<string, string>;
  spriteCache: Record<string, string>;
  cacheSprite: (key: string, value: string) => void;
}

export default function PokemonCard({
  entry,
  state,
  isShinyMode,
  onToggle,
  language,
  strings,
  typeLabels,
  spriteCache,
  cacheSprite,
}: PokemonCardProps) {
  const variant = isShinyMode ? "shiny" : "standard";
  const spriteKey = `${entry.id}:${variant}`;
  const cachedSprite = spriteCache[spriteKey];
  const fallbackSprite = isShinyMode ? entry.shinySprite : entry.sprite;
  useEffect(() => {
    if (cachedSprite) {
      return;
    }

    let cancelled = false;
    fetchImageAsDataUrl(fallbackSprite)
      .then((dataUrl) => {
        if (cancelled) return;
        cacheSprite(spriteKey, dataUrl);
      })
      .catch(() => {
        /* silent fallback to remote sprite */
      });

    return () => {
      cancelled = true;
    };
  }, [cachedSprite, fallbackSprite, spriteKey, cacheSprite]);

  const isCaught = Boolean(state?.caught);
  const isShiny = Boolean(state?.shiny);
  const active = isShinyMode ? isShiny : isCaught;
  const typeNames = entry.types ?? [];
  const typeBadges =
    typeNames.length > 0
      ? typeNames.map((type) => <TypeBadge key={type} type={type} label={typeLabels[type] ?? type} />)
      : [
        <span key="unknown" className="text-xs text-[var(--text-muted)]">
          {language === "fr" ? "Type inconnu" : "Type unknown"}
        </span>,
      ];
  const spriteSrc = cachedSprite ?? fallbackSprite;

  return (
    <button
      type="button"
      onClick={() => onToggle(entry.id)}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden text-left transition-all",
        "border border-[var(--keyline)]",
        "shadow-[var(--sh-l2)]",
        active
          ? isShinyMode
            ? "bg-[var(--bg-elev-2)] scale-[1.02] shadow-[0_6px_18px_rgba(237,230,215,0.25),0_1px_0_rgba(255,255,255,0.04)_inset] ring-[3px] ring-[var(--accent-gold)] ring-opacity-60"
            : "bg-[var(--bg-elev-2)] scale-[1.02] shadow-[0_6px_18px_rgba(202,158,78,0.25),0_1px_0_rgba(255,255,255,0.04)_inset] ring-[3px] ring-[var(--accent-green)] ring-opacity-50"
          : "bg-[var(--bg-elev-2)] hover:scale-[1.02] hover:shadow-[var(--sh-l3)] hover:bg-[var(--bg-elev-3)]",
        "duration-[220ms] ease-[var(--ease)]",
      )}
      style={{
        borderRadius: "var(--r-card)",
        background: active
          ? `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-2)`
          : `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-2)`,
        boxShadow: active
          ? `0 0 0 2px ${isShinyMode ? "var(--accent-gold)" : "var(--accent-green)"}, var(--sh-l2)`
          : "var(--sh-l2)",
      }}
      onMouseDown={(e) => {
        e.currentTarget.style.boxShadow = "var(--sh-pressed)";
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.boxShadow = active
          ? `0 0 0 2px ${isShinyMode ? "var(--accent-gold)" : "var(--accent-green)"}, var(--sh-l2)`
          : "var(--sh-l2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = active
          ? `0 0 0 2px ${isShinyMode ? "var(--accent-gold)" : "var(--accent-green)"}, var(--sh-l2)`
          : "var(--sh-l2)";
      }}
    >
      {/* Pokemon Number - Top Left Corner */}
      <div className="absolute left-3 top-3 z-10">
        <div
          className="px-2.5 py-1 backdrop-blur-sm bg-[var(--bg-elev-1)]"
          style={{
            borderRadius: "var(--r-pill)",
            border: "1px solid var(--hairline)",
            boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
          }}
        >
          <span
            className="font-semibold text-[var(--ink-secondary)]"
            style={{
              fontSize: "var(--fz-micro)",
              lineHeight: "var(--lh-micro)",
              letterSpacing: "var(--ls-labels)",
            }}
          >
            #{entry.entryNumber.toString().padStart(3, "0")}
          </span>
        </div>
      </div>

      {/* Status Badges - Top Right */}
      {isShiny && (
        <div className="absolute right-3 top-3 z-10">
          <div
            className="flex items-center gap-1 px-3 py-1"
            style={{
              borderRadius: "var(--r-pill)",
              background: `linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-amber) 100%)`,
              boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
              border: "1px solid rgba(0,0,0,0.3)",
            }}
          >
            <span className="text-sm">✨</span>
            <span
              className="uppercase tracking-wide font-bold"
              style={{
                fontSize: "var(--fz-micro)",
                letterSpacing: "var(--ls-labels)",
                color: "var(--bg-deep-1)",
                textShadow: "0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              {strings.shinyBadge}
            </span>
          </div>
        </div>
      )}
      {isCaught && !isShinyMode && !isShiny && (
        <div className="absolute right-3 top-3 z-10">
          <div
            className="flex items-center gap-1 px-3 py-1"
            style={{
              borderRadius: "var(--r-pill)",
              background: `linear-gradient(135deg, var(--accent-green) 0%, #7a9960 100%)`,
              boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
              border: "1px solid rgba(0,0,0,0.3)",
            }}
          >
            <span className="text-sm">✓</span>
            <span
              className="uppercase tracking-wide font-bold"
              style={{
                fontSize: "var(--fz-micro)",
                letterSpacing: "var(--ls-labels)",
                color: "var(--ink-primary)",
                textShadow: "0 1px 0 rgba(0,0,0,0.3)",
              }}
            >
              {strings.caughtBadge}
            </span>
          </div>
        </div>
      )}

      {/* Large Centered Pokemon Image with Backdrop */}
      <div className="relative flex items-center justify-center pt-12 pb-3">
        <div className="relative h-40 w-40">
          <Image
            src={spriteSrc}
            alt={entry.displayName}
            width={160}
            height={160}
            className={cn(
              "h-full w-full object-contain transition-all",
              active ? "scale-100 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]" : "scale-90 opacity-75 group-hover:scale-100 group-hover:opacity-100",
            )}
            style={{
              filter: active ? "drop-shadow(0 1px 0 rgba(0,0,0,0.6))" : "drop-shadow(0 1px 0 rgba(0,0,0,0.4))",
              transitionDuration: "var(--dur-med)",
              transitionTimingFunction: "var(--ease)",
            }}
            unoptimized
            priority
          />
        </div>
      </div>

      {/* Pokemon Info Section */}
      <div className="flex flex-col gap-2.5 px-4 pb-4 pt-2">
        {/* Pokemon Name */}
        <h3
          className="text-center font-bold text-[var(--ink-primary)] tracking-tight"
          style={{
            fontSize: "var(--fz-section)",
            lineHeight: "var(--lh-section)",
            textShadow: "0 1px 0 rgba(0,0,0,0.5)",
          }}
        >
          {entry.displayName}
        </h3>

        {/* Type Badges */}
        <div className="flex flex-wrap justify-center gap-1.5">{typeBadges}</div>

        {/* Status Text - Pokémon Style */}
        <div className="mt-1 text-center">
          <p
            className="uppercase tracking-wide text-[var(--ink-muted)]"
            style={{
              fontSize: "var(--fz-micro)",
              lineHeight: "var(--lh-micro)",
              letterSpacing: "var(--ls-labels)",
              fontWeight: 500,
            }}
          >
            {isShinyMode
              ? isShiny
                ? strings.caughtCopy.shinyCaptured
                : strings.caughtCopy.tapToLogShiny
              : isCaught
                ? strings.caughtCopy.caught
                : strings.caughtCopy.tapToLog}
          </p>
        </div>
      </div>
    </button>
  );
}
