"use client";

import PokemonCard from "@/components/pokemon/PokemonCard";
import { TYPE_LABELS, LanguageKey, TRANSLATIONS } from "@/lib/i18n";
import type { TrackerEntryState } from "@/types/tracker";
import type { PokemonWithMetadata } from "@/types/pokemon";

interface PokemonGridProps {
  entries: PokemonWithMetadata[];
  dexState: Record<number, TrackerEntryState> | undefined;
  isShinyMode: boolean;
  onToggle: (id: number) => void;
  language: LanguageKey;
  strings: (typeof TRANSLATIONS)[LanguageKey];
  spriteCache: Record<string, string>;
  cacheSprite: (key: string, value: string) => void;
}

export default function PokemonGrid({
  entries,
  dexState,
  isShinyMode,
  onToggle,
  language,
  strings,
  spriteCache,
  cacheSprite,
}: PokemonGridProps) {
  const typeLabels = TYPE_LABELS[language];

  return (
    <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {entries.map((entry) => (
        <PokemonCard
          key={entry.id}
          entry={entry}
          state={dexState?.[entry.id]}
          isShinyMode={isShinyMode}
          onToggle={onToggle}
          language={language}
          strings={strings}
          typeLabels={typeLabels}
          spriteCache={spriteCache}
          cacheSprite={cacheSprite}
        />
      ))}
    </div>
  );
}
