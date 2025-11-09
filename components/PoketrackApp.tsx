"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

import PokemonGrid from "@/components/pokemon/PokemonGrid";
import ModeToggle from "@/components/sidebar/ModeToggle";
import SidebarSection from "@/components/sidebar/SidebarSection";
import StatsPanel from "@/components/sidebar/StatsPanel";
import { usePersistentState } from "@/hooks/usePersistentState";
import { cn } from "@/lib/cn";
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  LanguageKey,
  LocalizedString,
  SortMode,
} from "@/lib/i18n";
import { DEX_OPTIONS, PokemonDexEntry, fetchDexEntries } from "@/lib/pokedex";
import { fetchSpeciesBatch } from "@/lib/pokemonSpecies";
import { fetchTypesBatch } from "@/lib/pokemonTypes";
import {
  TRACKER_FILE_SIGNATURE,
  TRACKER_SCHEMA_VERSION,
  TRACKER_STORAGE_KEY,
  TrackerFilePayload,
  TrackerState,
  createEmptyTrackerEntry,
} from "@/types/tracker";
import type { PokemonWithMetadata, PokemonWithTypes } from "@/types/pokemon";

type Banner = {
  tone: "success" | "error";
  message: string;
};

type FetchState = "idle" | "loading" | "ready" | "error";
type ThemeMode = "light" | "dark";
type SpriteCacheState = Record<string, string>;
type DexCacheState = Record<string, PokemonDexEntry[]>;

const LANGUAGE_STORAGE_KEY = "poketrack-language";
const THEME_STORAGE_KEY = "poketrack-theme";
const TYPE_CACHE_STORAGE_KEY = "poketrack-type-cache-v1";
const SPECIES_CACHE_STORAGE_KEY = "poketrack-species-cache-v1";
const SPRITE_CACHE_STORAGE_KEY = "poketrack-sprite-cache-v1";
const DEX_CACHE_STORAGE_KEY = "poketrack-dex-cache-v1";

export default function PoketrackApp() {
  const [selectedDexId, setSelectedDexId] = useState<string>(DEX_OPTIONS[0].id);
  const [searchTerm, setSearchTerm] = useState("");
  const [isShinyMode, setIsShinyMode] = useState(false);
  const [entries, setEntries] = useState<PokemonDexEntry[]>([]);
  const [fetchState, setFetchState] = useState<FetchState>("idle");
  const [fetchError, setFetchError] = useState("");
  const [trackerState, setTrackerState, trackerReady] = usePersistentState<TrackerState>(
    TRACKER_STORAGE_KEY,
    {},
  );
  const [language, setLanguage, languageReady] = usePersistentState<LanguageKey>(
    LANGUAGE_STORAGE_KEY,
    "en",
  );
  const [theme, setTheme, themeReady] = usePersistentState<ThemeMode>(THEME_STORAGE_KEY, "light");
  const [typeCache, setTypeCache, typeCacheReady] = usePersistentState<Record<number, string[]>>(
    TYPE_CACHE_STORAGE_KEY,
    {},
  );
  const [speciesCache, setSpeciesCache, speciesCacheReady] = usePersistentState<
    Record<number, LocalizedString>
  >(SPECIES_CACHE_STORAGE_KEY, {});
  const [spriteCache, setSpriteCache, spriteCacheReady] = usePersistentState<SpriteCacheState>(
    SPRITE_CACHE_STORAGE_KEY,
    {},
  );
  const [dexCache, setDexCache, dexCacheReady] = usePersistentState<DexCacheState>(
    DEX_CACHE_STORAGE_KEY,
    {},
  );
  const [banner, setBanner] = useState<Banner | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [sortMode, setSortMode] = useState<SortMode>("number");
  const [typesLoading, setTypesLoading] = useState(false);
  const [speciesLoading, setSpeciesLoading] = useState(false);

  const strings = TRANSLATIONS[language];
  const selectedDex = useMemo(
    () => DEX_OPTIONS.find((dex) => dex.id === selectedDexId) ?? DEX_OPTIONS[0],
    [selectedDexId],
  );

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.dataset.theme = theme;
  }, [theme, themeReady]);

  useEffect(() => {
    if (!banner) return;
    const timeout = window.setTimeout(() => setBanner(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [banner]);

  const dexCacheRef = useRef(dexCache);
  useEffect(() => {
    dexCacheRef.current = dexCache;
  }, [dexCache]);

  useEffect(() => {
    const cached = dexCache[selectedDexId];
    if (cached?.length) {
      setEntries(cached);
      setFetchState("ready");
    }
  }, [selectedDexId, dexCache]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const hydrateDex = async () => {
      if (!dexCacheRef.current[selectedDexId]) {
        setFetchState("loading");
      }
      setFetchError("");

      try {
        const dexEntries = await fetchDexEntries(selectedDexId, controller.signal);
        if (cancelled) return;
        setEntries(dexEntries);
        setFetchState("ready");
        setDexCache((previous) => ({ ...previous, [selectedDexId]: dexEntries }));
      } catch (error) {
        if (cancelled || controller.signal.aborted) {
          return;
        }
        console.error(error);
        setFetchError(error instanceof Error ? error.message : "Unable to load dex");
        if (!dexCacheRef.current[selectedDexId]) {
          setFetchState("error");
        }
      }
    };

    hydrateDex();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selectedDexId, reloadKey, setDexCache]);

  const missingTypeIds = useMemo(() => {
    if (!entries.length) return [] as number[];
    return entries.filter((entry) => !typeCache[entry.id])?.map((entry) => entry.id) ?? [];
  }, [entries, typeCache]);

  const missingSpeciesIds = useMemo(() => {
    if (!entries.length) return [] as number[];
    return entries.filter((entry) => !speciesCache[entry.id])?.map((entry) => entry.id) ?? [];
  }, [entries, speciesCache]);

  useEffect(() => {
    if (!missingTypeIds.length) {
      setTypesLoading(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setTypesLoading(true);

    fetchTypesBatch(missingTypeIds, { signal: controller.signal, concurrency: 12 })
      .then((result) => {
        if (cancelled) return;
        setTypeCache((previous) => ({ ...previous, ...result }));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.warn("Unable to hydrate Pokémon types", error);
      })
      .finally(() => {
        if (!cancelled) {
          setTypesLoading(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [missingTypeIds, setTypeCache]);

  useEffect(() => {
    if (!missingSpeciesIds.length) {
      setSpeciesLoading(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setSpeciesLoading(true);

    fetchSpeciesBatch(missingSpeciesIds, { signal: controller.signal, concurrency: 6 })
      .then((result) => {
        if (cancelled) return;
        setSpeciesCache((previous) => ({ ...previous, ...result }));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.warn("Unable to hydrate Pokémon species names", error);
      })
      .finally(() => {
        if (!cancelled) {
          setSpeciesLoading(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [missingSpeciesIds, setSpeciesCache]);

  const currentDexState = useMemo(
    () => trackerState[selectedDexId] ?? {},
    [trackerState, selectedDexId],
  );

  const entriesWithTypes: PokemonWithTypes[] = useMemo(
    () => entries.map((entry) => ({ ...entry, types: typeCache[entry.id] })),
    [entries, typeCache],
  );

  const entriesWithMetadata: PokemonWithMetadata[] = useMemo(
    () =>
      entriesWithTypes.map((entry) => ({
        ...entry,
        displayName: speciesCache[entry.id]?.[language] ?? entry.name,
      })),
    [entriesWithTypes, speciesCache, language],
  );

  const filteredEntries = useMemo(() => {
    if (!searchTerm.trim()) {
      return entriesWithMetadata;
    }

    const term = searchTerm.trim().toLowerCase();
    return entriesWithMetadata.filter((entry) => {
      const idMatch = entry.entryNumber.toString().padStart(3, "0").includes(term);
      const nameMatch = entry.displayName.toLowerCase().includes(term);
      return idMatch || nameMatch;
    });
  }, [entriesWithMetadata, searchTerm]);

  const sortedEntries = useMemo(() => {
    const list = [...filteredEntries];

    return list.sort((a, b) => {
      const getCaughtState = (entry: PokemonWithMetadata) => currentDexState[entry.id];

      switch (sortMode) {
        case "name":
          return a.displayName.localeCompare(b.displayName);
        case "type": {
          const typeA = a.types?.[0] ?? "zzz";
          const typeB = b.types?.[0] ?? "zzz";
          return typeA.localeCompare(typeB) || a.entryNumber - b.entryNumber;
        }
        case "caught": {
          const caughtA = Number(Boolean(getCaughtState(a)?.caught));
          const caughtB = Number(Boolean(getCaughtState(b)?.caught));
          return caughtA - caughtB || a.entryNumber - b.entryNumber;
        }
        case "shiny": {
          const shinyA = Number(Boolean(getCaughtState(a)?.shiny));
          const shinyB = Number(Boolean(getCaughtState(b)?.shiny));
          return shinyB - shinyA || a.entryNumber - b.entryNumber;
        }
        case "number":
        default:
          return a.entryNumber - b.entryNumber;
      }
    });
  }, [filteredEntries, sortMode, currentDexState]);

  const stats = useMemo(() => {
    const snapshot = trackerState[selectedDexId] ?? {};
    let caught = 0;
    let shiny = 0;

    entries.forEach((entry) => {
      const entryState = snapshot[entry.id];
      if (entryState?.caught) caught += 1;
      if (entryState?.shiny) shiny += 1;
    });

    return {
      total: entries.length,
      caught,
      shiny,
      caughtPercent: entries.length ? Math.round((caught / entries.length) * 100) : 0,
      shinyPercent: entries.length ? Math.round((shiny / entries.length) * 100) : 0,
    };
  }, [entries, trackerState, selectedDexId]);

  const toggleEntry = (pokemonId: number) => {
    setTrackerState((previous) => {
      const dexSnapshot = previous[selectedDexId] ?? {};
      const entrySnapshot = dexSnapshot[pokemonId] ?? createEmptyTrackerEntry();
      const field = isShinyMode ? "shiny" : "caught";
      const updatedEntry = { ...entrySnapshot, [field]: !entrySnapshot[field] };

      return {
        ...previous,
        [selectedDexId]: {
          ...dexSnapshot,
          [pokemonId]: updatedEntry,
        },
      } satisfies TrackerState;
    });
  };

  const clearDex = () => {
    const label = selectedDex.label[language];
    const shouldClear = window.confirm(`${strings.confirmReset} ${label}?`);
    if (!shouldClear) return;

    setTrackerState((previous) => {
      const next = { ...previous } as TrackerState;
      delete next[selectedDexId];
      return next;
    });
    setBanner({ tone: "success", message: strings.saveCleared });
  };

  const handleExport = () => {
    try {
      const payload: TrackerFilePayload = {
        signature: TRACKER_FILE_SIGNATURE,
        version: TRACKER_SCHEMA_VERSION,
        data: trackerState,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `poketrack-${new Date().toISOString()}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      setBanner({ tone: "success", message: strings.exportSuccess });
    } catch (error) {
      console.error(error);
      setBanner({ tone: "error", message: strings.exportError });
    }
  };

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const payload = JSON.parse(text) as TrackerFilePayload;
      if (payload.signature !== TRACKER_FILE_SIGNATURE) {
        throw new Error(strings.importInvalid);
      }
      if (payload.version !== TRACKER_SCHEMA_VERSION) {
        throw new Error(strings.importVersionMismatch);
      }
      setTrackerState(payload.data ?? {});
      setBanner({ tone: "success", message: strings.importSuccess });
    } catch (error) {
      console.error(error);
      setBanner({
        tone: "error",
        message: error instanceof Error ? error.message : strings.importError,
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const triggerImport = () => fileInputRef.current?.click();

  const refreshDex = () => setReloadKey((value) => value + 1);

  const cacheSprite = useCallback(
    (key: string, value: string) => {
      setSpriteCache((previous) => {
        if (previous[key]) {
          return previous;
        }
        return { ...previous, [key]: value };
      });
    },
    [setSpriteCache],
  );

  const persistenceReady =
    trackerReady &&
    languageReady &&
    themeReady &&
    typeCacheReady &&
    speciesCacheReady &&
    spriteCacheReady &&
    dexCacheReady;

  const isLoading = fetchState === "loading" || !persistenceReady;
  const dexLabel = selectedDex.label[language];
  const dexRegion = selectedDex.region[language];
  const dexDescription = selectedDex.description[language];

  return (
    <div
      className="relative min-h-screen pb-16 pt-10 transition-colors"
      style={{
        transitionDuration: "var(--dur-slow)",
        transitionTimingFunction: "var(--ease)",
      }}
    >
      <div className="mx-auto flex flex-col gap-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="text-center">
          <h1 className="font-black text-[var(--ink-primary)] tracking-tight text-4xl sm:text-5xl lg:text-6xl xl:text-7xl"
            style={{
              textShadow: "0 2px 4px rgba(0,0,0,0.6)",
            }}
          >
            {"Poketrack"}
          </h1>
        </header>

        {/* Banner Notifications */}
        {banner && (
          <div
            className={cn(
              "px-5 py-3 text-center text-sm font-bold animate-in fade-in slide-in-from-top-2",
            )}
            style={{
              borderRadius: "var(--r-card)",
              border: `2px solid ${banner.tone === "success" ? "var(--accent-green)" : "var(--accent-red)"}`,
              background:
                banner.tone === "success"
                  ? `linear-gradient(135deg, rgba(153,161,122,0.2) 0%, rgba(122,153,96,0.2) 100%), var(--bg-elev-2)`
                  : `linear-gradient(135deg, rgba(181,74,57,0.2) 0%, rgba(138,56,41,0.2) 100%), var(--bg-elev-2)`,
              boxShadow: "var(--sh-l2)",
              color: banner.tone === "success" ? "var(--accent-green)" : "var(--accent-red)",
              animationDuration: "var(--dur-slow)",
              animationTimingFunction: "var(--ease)",
            }}
          >
            {banner.message}
          </div>
        )}

        <div className="lg:flex lg:items-start lg:gap-6">
          {/* Sidebar - Pokémon Menu Style */}
          <aside
            className="mb-6 w-full space-y-4 lg:sticky lg:top-6 lg:mb-0 lg:max-h-[calc(100vh-3rem)] lg:w-[20%] lg:flex-shrink-0 lg:overflow-y-auto xl:w-[18%] 2xl:w-[16%]"
            style={{
              scrollbarWidth: 'none', /* Firefox */
              msOverflowStyle: 'none', /* IE and Edge */
            }}
          >
            <SidebarSection title={strings.sidebarTitle}>
              <label
                className="uppercase tracking-wider font-bold text-[var(--ink-muted)]"
                style={{
                  fontSize: "var(--fz-micro)",
                  letterSpacing: "var(--ls-labels)",
                }}
              >
                {strings.languageLabel}
              </label>
              <div className="mt-2">
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as LanguageKey)}
                  className="w-full px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition-colors"
                  style={{
                    borderRadius: "var(--r-pill)",
                    border: "1px solid var(--keyline)",
                    background: `var(--bg-elev-1)`,
                    boxShadow: "0 1px 0 var(--hairline) inset",
                    fontSize: "var(--fz-small)",
                    lineHeight: "var(--lh-small)",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.outline = "2px solid var(--accent-amber)";
                    e.currentTarget.style.outlineOffset = "2px";
                    e.currentTarget.style.boxShadow = "0 0 0 6px rgba(237, 230, 215, 0.18)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.outline = "none";
                    e.currentTarget.style.boxShadow = "0 1px 0 var(--hairline) inset";
                  }}
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <label
                className="mt-4 block uppercase tracking-wider font-bold text-[var(--ink-muted)]"
                style={{
                  fontSize: "var(--fz-micro)",
                  letterSpacing: "var(--ls-labels)",
                }}
              >
                {strings.themeLabel}
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "light", label: strings.themeLight, icon: "☀️" },
                    { id: "dark", label: strings.themeDark, icon: "🌙" },
                  ] as Array<{ id: ThemeMode; label: string; icon: string }>
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTheme(option.id)}
                    className={cn("px-3 py-2.5 text-sm font-bold transition-all")}
                    style={{
                      borderRadius: "var(--r-pill)",
                      border: "1px solid var(--keyline)",
                      background:
                        theme === option.id
                          ? `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, var(--accent-teal) 100%)`
                          : `var(--bg-elev-1)`,
                      color: theme === option.id ? "var(--ink-primary)" : "var(--ink-secondary)",
                      boxShadow: theme === option.id ? "var(--sh-l2)" : "0 1px 0 var(--hairline) inset",
                      transform: theme === option.id ? "scale(1.02)" : "scale(1)",
                      transitionDuration: "var(--dur-med)",
                      transitionTimingFunction: "var(--ease)",
                    }}
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <span>{option.icon}</span>
                      <span>{option.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            </SidebarSection>

            <SidebarSection title={strings.dexSectionTitle} caption={strings.dexSectionCaption}>
              <label
                className="uppercase tracking-wider font-bold text-[var(--ink-muted)]"
                style={{
                  fontSize: "var(--fz-micro)",
                  letterSpacing: "var(--ls-labels)",
                }}
              >
                {language === "fr" ? "Sélection" : "Selection"}
              </label>
              <select
                value={selectedDexId}
                onChange={(event) => {
                  setSelectedDexId(event.target.value);
                  setIsShinyMode(false);
                }}
                className="mt-2 w-full px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] transition-colors"
                style={{
                  borderRadius: "var(--r-pill)",
                  border: "1px solid var(--keyline)",
                  background: `var(--bg-elev-1)`,
                  boxShadow: "0 1px 0 var(--hairline) inset",
                  fontSize: "var(--fz-small)",
                  lineHeight: "var(--lh-small)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.outline = "2px solid var(--accent-amber)";
                  e.currentTarget.style.outlineOffset = "2px";
                  e.currentTarget.style.boxShadow = "0 0 0 6px rgba(237, 230, 215, 0.18)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.outline = "none";
                  e.currentTarget.style.boxShadow = "0 1px 0 var(--hairline) inset";
                }}
              >
                {DEX_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label[language]}
                  </option>
                ))}
              </select>
              <div
                className="text-sm mt-3 p-4"
                style={{
                  borderRadius: "var(--r-row)",
                  border: "1px solid var(--keyline)",
                  background: `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-1)`,
                  boxShadow: "var(--sh-l1), 0 1px 0 var(--hairline) inset",
                }}
              >
                <p
                  className="uppercase tracking-widest text-[var(--ink-muted)] font-bold"
                  style={{
                    fontSize: "var(--fz-micro)",
                    letterSpacing: "var(--ls-labels)",
                  }}
                >
                  {dexRegion}
                </p>
                <p
                  className="text-[var(--ink-primary)] font-black mt-1"
                  style={{
                    fontSize: "var(--fz-title)",
                    lineHeight: "var(--lh-title)",
                    textShadow: "0 1px 0 rgba(0,0,0,0.5)",
                  }}
                >
                  {dexLabel}
                </p>
                <p
                  className="text-[var(--ink-secondary)] mt-1.5 font-medium"
                  style={{
                    fontSize: "var(--fz-small)",
                    lineHeight: "var(--lh-small)",
                  }}
                >
                  {dexDescription}
                </p>
              </div>
            </SidebarSection>

            <SidebarSection>
              <div className="grid gap-3">
                <StatsPanel
                  label={strings.statsCaught}
                  value={stats.caught}
                  total={stats.total}
                  percent={stats.caughtPercent}
                  tone="rose"
                />
                <StatsPanel
                  label={strings.statsShiny}
                  value={stats.shiny}
                  total={stats.total}
                  percent={stats.shinyPercent}
                  tone="amber"
                />
              </div>

              <ModeToggle
                isShinyMode={isShinyMode}
                onToggle={setIsShinyMode}
                standardLabel={strings.standardMode}
                shinyLabel={strings.shinyMode}
                caption={strings.modeCaption}
                heading={strings.modeHeading}
                label={strings.modeToggleLabel}
              />
            </SidebarSection>

            <SidebarSection title={strings.saveToolsTitle} caption={strings.toolsCaption}>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex-1 px-4 py-3 text-sm font-bold text-[var(--ink-primary)] transition-all"
                  style={{
                    borderRadius: "var(--r-pill)",
                    background: `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, var(--accent-green) 100%)`,
                    border: "1px solid rgba(0,0,0,0.3)",
                    boxShadow: "var(--sh-l2)",
                    transitionDuration: "var(--dur-med)",
                    transitionTimingFunction: "var(--ease)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.02)";
                    e.currentTarget.style.boxShadow = "var(--sh-l3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow = "var(--sh-l2)";
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = "var(--sh-pressed)";
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = "var(--sh-l2)";
                  }}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <span>💾</span>
                    <span>{strings.exportLabel}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={triggerImport}
                  className="flex-1 px-4 py-3 text-sm font-bold text-[var(--ink-primary)] transition-all"
                  style={{
                    borderRadius: "var(--r-pill)",
                    background: `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, var(--accent-teal) 100%)`,
                    border: "1px solid rgba(0,0,0,0.3)",
                    boxShadow: "var(--sh-l2)",
                    transitionDuration: "var(--dur-med)",
                    transitionTimingFunction: "var(--ease)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.02)";
                    e.currentTarget.style.boxShadow = "var(--sh-l3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.boxShadow = "var(--sh-l2)";
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = "var(--sh-pressed)";
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = "var(--sh-l2)";
                  }}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <span>📂</span>
                    <span>{strings.importLabel}</span>
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportChange}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <button
                  type="button"
                  onClick={clearDex}
                  className="flex-1 px-4 py-2.5 font-bold text-[var(--accent-red)] transition-all"
                  style={{
                    borderRadius: "var(--r-pill)",
                    border: "1px solid rgba(235, 231, 206, 0.28)",
                    background: "transparent",
                    transitionDuration: "var(--dur-med)",
                    transitionTimingFunction: "var(--ease)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(235, 231, 206, 0.08)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  {strings.resetDex}
                </button>
                <button
                  type="button"
                  onClick={refreshDex}
                  className="flex-1 px-4 py-2.5 font-bold text-[var(--ink-primary)] transition-all"
                  style={{
                    borderRadius: "var(--r-pill)",
                    border: "1px solid rgba(235, 231, 206, 0.28)",
                    background: "transparent",
                    transitionDuration: "var(--dur-med)",
                    transitionTimingFunction: "var(--ease)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(235, 231, 206, 0.08)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  {strings.refreshDex}
                </button>
              </div>
            </SidebarSection>
          </aside>

          {/* Main Content - Pokédex View */}
          <main className="w-full space-y-5 lg:w-[80%] lg:flex-1">
            {/* Search and Sort Section */}
            <section
              className="p-5"
              style={{
                borderRadius: "var(--r-card)",
                background: `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-2)`,
                border: "1px solid var(--keyline)",
                boxShadow: "var(--sh-l2)",
              }}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={strings.searchPlaceholder}
                    className="w-full px-4 py-3 text-base font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-all"
                    style={{
                      borderRadius: "var(--r-pill)",
                      border: "1px solid var(--keyline)",
                      background: `rgba(255, 255, 255, 0.06)`,
                      boxShadow: "var(--sh-pressed), 0 1px 0 var(--hairline) inset",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.outline = "2px solid var(--accent-amber)";
                      e.currentTarget.style.outlineOffset = "2px";
                      e.currentTarget.style.boxShadow = "0 0 0 6px rgba(237, 230, 215, 0.18), var(--sh-pressed)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.outline = "none";
                      e.currentTarget.style.boxShadow = "var(--sh-pressed), 0 1px 0 var(--hairline) inset";
                    }}
                  />
                  {(typesLoading || speciesLoading) && (
                    <p
                      className="mt-2 text-[var(--ink-muted)] font-medium"
                      style={{
                        fontSize: "var(--fz-micro)",
                      }}
                    >
                      {strings.hydratingTypes}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  <p
                    className="uppercase tracking-wider font-bold text-[var(--ink-muted)]"
                    style={{
                      fontSize: "var(--fz-micro)",
                      letterSpacing: "var(--ls-labels)",
                    }}
                  >
                    {strings.sortLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(strings.sortOptions) as SortMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSortMode(mode)}
                        className={cn("px-3 py-2 font-bold transition-all")}
                        style={{
                          borderRadius: "var(--r-chip)",
                          border: "1px solid var(--keyline)",
                          background:
                            sortMode === mode
                              ? `linear-gradient(180deg, rgba(255,255,255,0.08) 0%, var(--accent-teal) 100%)`
                              : `var(--bg-elev-1)`,
                          color: sortMode === mode ? "var(--ink-primary)" : "var(--ink-muted)",
                          boxShadow: sortMode === mode ? "var(--sh-l2)" : "0 1px 0 var(--hairline) inset",
                          transform: sortMode === mode ? "scale(1.02)" : "scale(1)",
                          fontSize: "var(--fz-micro)",
                          transitionDuration: "var(--dur-med)",
                          transitionTimingFunction: "var(--ease)",
                        }}
                      >
                        {strings.sortOptions[mode]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Pokédex Grid Section */}
            <section
              className="p-5"
              style={{
                borderRadius: "var(--r-card)",
                background: `linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.06) 100%), var(--bg-elev-2)`,
                border: "1px solid var(--keyline)",
                boxShadow: "var(--sh-l2)",
              }}
            >
              <div className="flex flex-col gap-3 pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p
                    className="uppercase tracking-widest font-bold text-[var(--ink-muted)]"
                    style={{
                      fontSize: "var(--fz-micro)",
                      letterSpacing: "var(--ls-labels)",
                    }}
                  >
                    {dexRegion}
                  </p>
                  <h2
                    className="text-[var(--ink-primary)] font-black mt-1"
                    style={{
                      fontSize: "var(--fz-display)",
                      lineHeight: "var(--lh-display)",
                      textShadow: "0 1px 0 rgba(0,0,0,0.5)",
                    }}
                  >
                    {dexLabel}
                  </h2>
                  <p
                    className="text-[var(--ink-secondary)] mt-1 font-medium"
                    style={{
                      fontSize: "var(--fz-small)",
                      lineHeight: "var(--lh-small)",
                    }}
                  >
                    {dexDescription}
                  </p>
                </div>
                <div
                  className="inline-flex items-center gap-2 px-4 py-2"
                  style={{
                    borderRadius: "var(--r-pill)",
                    background: `linear-gradient(135deg, var(--accent-teal) 0%, var(--accent-blue) 100%)`,
                    boxShadow: "var(--sh-l2)",
                    border: "1px solid rgba(0,0,0,0.3)",
                  }}
                >
                  <span
                    className="font-bold tabular-nums text-[var(--ink-primary)]"
                    style={{
                      fontSize: "var(--fz-small)",
                      textShadow: "0 1px 0 rgba(0,0,0,0.4)",
                    }}
                  >
                    {stats.total
                      ? `${stats.caught}/${stats.total} · ${stats.shiny} ✨`
                      : strings.loadingEntries}
                  </span>
                </div>
              </div>

              {fetchState === "error" && (
                <div
                  className="p-6 text-center text-sm"
                  style={{
                    borderRadius: "var(--r-card)",
                    border: "2px solid var(--accent-red)",
                    background: `linear-gradient(135deg, rgba(181,74,57,0.2) 0%, rgba(138,56,41,0.2) 100%), var(--bg-elev-2)`,
                    boxShadow: "var(--sh-l2)",
                  }}
                >
                  <p className="font-bold text-[var(--accent-red)]">{strings.errorTitle}</p>
                  <p className="mt-2 text-[var(--ink-secondary)]">{strings.errorHelp}</p>
                  {fetchError && (
                    <p
                      className="mt-1 text-[var(--ink-muted)]"
                      style={{
                        fontSize: "var(--fz-micro)",
                      }}
                    >
                      {fetchError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={refreshDex}
                    className="mt-4 px-5 py-2.5 text-sm font-bold text-[var(--ink-primary)] transition-all"
                    style={{
                      borderRadius: "var(--r-pill)",
                      background: `linear-gradient(135deg, var(--accent-red) 0%, #8a3829 100%)`,
                      border: "1px solid rgba(0,0,0,0.3)",
                      boxShadow: "var(--sh-l2)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = "var(--sh-l3)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = "var(--sh-l2)";
                    }}
                  >
                    {strings.retry}
                  </button>
                </div>
              )}

              {isLoading && (
                <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-72 animate-pulse"
                      style={{
                        borderRadius: "var(--r-card)",
                        background: `var(--bg-elev-1)`,
                        border: "1px solid var(--keyline)",
                      }}
                    />
                  ))}
                </div>
              )}

              {!isLoading && fetchState === "ready" && (
                <PokemonGrid
                  entries={sortedEntries}
                  dexState={currentDexState}
                  isShinyMode={isShinyMode}
                  onToggle={toggleEntry}
                  language={language}
                  strings={strings}
                  spriteCache={spriteCache}
                  cacheSprite={cacheSprite}
                />
              )}

              {!isLoading && fetchState === "ready" && sortedEntries.length === 0 && (
                <p
                  className="pt-6 text-center text-[var(--ink-muted)] font-medium"
                  style={{
                    fontSize: "var(--fz-small)",
                  }}
                >
                  {strings.searchNoResults}
                </p>
              )}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
