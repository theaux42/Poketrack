import type { LocalizedString } from "@/lib/i18n";
import { formatPokemonName } from "@/lib/pokedex";

const SPECIES_API_BASE = "https://pokeapi.co/api/v2/pokemon-species";

type PokemonSpeciesResponse = {
  name: string;
  names: Array<{
    language: {
      name: string;
    };
    name: string;
  }>;
};

const FALLBACK_LANGS = ["en", "fr"] as const;

const fetchSpeciesNames = async (id: number, signal?: AbortSignal): Promise<LocalizedString> => {
  const response = await fetch(`${SPECIES_API_BASE}/${id}`, { signal });
  if (!response.ok) {
    throw new Error(`Unable to load Pokémon species data for id ${id}`);
  }

  const payload: PokemonSpeciesResponse = await response.json();
  const localized: Partial<LocalizedString> = {};

  payload.names.forEach((entry) => {
    const language = entry.language.name;
    if (language === "en") localized.en = entry.name;
    if (language === "fr") localized.fr = entry.name;
  });

  FALLBACK_LANGS.forEach((lang) => {
    if (!localized[lang]) {
      localized[lang] = formatPokemonName(payload.name);
    }
  });

  return localized as LocalizedString;
};

export const fetchSpeciesBatch = async (
  ids: number[],
  options: { signal?: AbortSignal; concurrency?: number } = {},
): Promise<Record<number, LocalizedString>> => {
  if (ids.length === 0) {
    return {};
  }

  const { signal, concurrency = 8 } = options;
  const requests = [...new Set(ids)];
  const results: Record<number, LocalizedString> = {};

  let cursor = 0;
  const worker = async () => {
    while (cursor < requests.length) {
      const index = cursor;
      cursor += 1;
      const id = requests[index];

      try {
        const names = await fetchSpeciesNames(id, signal);
        results[id] = names;
      } catch (error) {
        console.warn(error);
      }
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, requests.length) }, worker);
  await Promise.all(workers);
  return results;
};
