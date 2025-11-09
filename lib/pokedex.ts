import type { LocalizedString } from "@/lib/i18n";

export type DexOption = {
  id: string;
  label: LocalizedString;
  region: LocalizedString;
  description: LocalizedString;
  accentFrom: string;
  accentTo: string;
};

export interface PokemonDexEntry {
  id: number;
  entryNumber: number;
  name: string;
  sprite: string;
  shinySprite: string;
}

type PokeApiPokedexResponse = {
  pokemon_entries: Array<{
    entry_number: number;
    pokemon_species: {
      name: string;
      url: string;
    };
  }>;
};

const OFFICIAL_ART_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";
const STANDARD_SPRITE_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

const localized = (en: string, fr: string): LocalizedString => ({ en, fr });

export const DEX_OPTIONS: DexOption[] = [
  {
    id: "hisui",
    label: localized("Legends: Arceus", "Légendes: Arceus"),
    region: localized("Hisui Pokédex", "Pokédex de Hisui"),
    description: localized(
      "All species featured in Pokémon Legends: Arceus for quick field tracking.",
      "Toutes les espèces de Pokémon Légendes: Arceus pour un suivi rapide.",
    ),
    accentFrom: "from-amber-400",
    accentTo: "to-orange-500",
  },
  {
    id: "national",
    label: localized("National Dex", "Pokédex National"),
    region: localized("All Regions", "Toutes les régions"),
    description: localized(
      "The complete National Pokédex for multi-game trainers.",
      "Le Pokédex national complet pour les dresseurs multi-jeux.",
    ),
    accentFrom: "from-rose-500",
    accentTo: "to-red-600",
  },
  {
    id: "paldea",
    label: localized("Scarlet & Violet", "Écarlate & Violet"),
    region: localized("Paldea Pokédex", "Pokédex de Paldea"),
    description: localized(
      "Every Paldean species from Generation 9 travels.",
      "Toutes les espèces de Paldea pour les aventures de la Gen 9.",
    ),
    accentFrom: "from-purple-500",
    accentTo: "to-violet-700",
  },
  {
    id: "galar",
    label: localized("Sword & Shield", "Épée & Bouclier"),
    region: localized("Galar Pokédex", "Pokédex de Galar"),
    description: localized(
      "Track encounters across Galar and the Isle of Armor.",
      "Suis tes captures dans Galar et l’Île Solitaire de l’Armure.",
    ),
    accentFrom: "from-blue-500",
    accentTo: "to-indigo-600",
  },
];

const NAME_OVERRIDES: Record<string, string> = {
  "oricorio-baile": "Oricorio",
  "oricorio-pau": "Oricorio (Pa'u)",
  "oricorio-pom-pom": "Oricorio (Pom-Pom)",
  "oricorio-sensu": "Oricorio (Sensu)",
  "mr-mime": "Mr. Mime",
  "mr-rime": "Mr. Rime",
  "type-null": "Type: Null",
  "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o",
  "kommo-o": "Kommo-o",
  "ho-oh": "Ho-Oh",
};

export const formatPokemonName = (value: string) =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const extractIdFromUrl = (url: string) => {
  const segments = url.split("/").filter(Boolean);
  return Number(segments[segments.length - 1]);
};

const buildSpriteUrl = (id: number) => `${OFFICIAL_ART_BASE}/${id}.png`;
const buildShinySpriteUrl = (id: number) => `${STANDARD_SPRITE_BASE}/shiny/${id}.png`;

export const fetchDexEntries = async (
  dexId: string,
  signal?: AbortSignal,
): Promise<PokemonDexEntry[]> => {
  const response = await fetch(`https://pokeapi.co/api/v2/pokedex/${dexId}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to reach PokéAPI right now. Try again in a moment.");
  }

  const payload: PokeApiPokedexResponse = await response.json();

  return payload.pokemon_entries
    .map((entry) => {
      const id = extractIdFromUrl(entry.pokemon_species.url);
      const slug = entry.pokemon_species.name as string;

      return {
        id,
        entryNumber: entry.entry_number as number,
        name: NAME_OVERRIDES[slug] ?? formatPokemonName(slug),
        sprite: buildSpriteUrl(id),
        shinySprite: buildShinySpriteUrl(id),
      } satisfies PokemonDexEntry;
    })
    .sort((a: PokemonDexEntry, b: PokemonDexEntry) => a.entryNumber - b.entryNumber);
};
