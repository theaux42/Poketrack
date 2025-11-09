import type { PokemonDexEntry } from "@/lib/pokedex";

export type PokemonWithTypes = PokemonDexEntry & { types?: string[] };
export type PokemonWithMetadata = PokemonWithTypes & { displayName: string };
