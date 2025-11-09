type PokemonDetailResponse = {
  types: Array<{
    slot: number;
    type: {
      name: string;
    };
  }>;
};

const API_BASE = "https://pokeapi.co/api/v2/pokemon";

const fetchPokemonTypes = async (id: number, signal?: AbortSignal): Promise<string[]> => {
  const response = await fetch(`${API_BASE}/${id}`, { signal });
  if (!response.ok) {
    throw new Error(`Unable to load Pokémon data for id ${id}`);
  }

  const data: PokemonDetailResponse = await response.json();
  return data.types
    .sort((a, b) => a.slot - b.slot)
    .map((typeData) => typeData.type.name.toLowerCase());
};

export const fetchTypesBatch = async (
  ids: number[],
  options: { signal?: AbortSignal; concurrency?: number } = {},
): Promise<Record<number, string[]>> => {
  if (ids.length === 0) {
    return {};
  }

  const { signal, concurrency = 10 } = options;
  const pending = [...new Set(ids)];
  const results: Record<number, string[]> = {};

  let index = 0;
  const worker = async () => {
    while (index < pending.length) {
      const currentIndex = index;
      index += 1;
      const id = pending[currentIndex];

      try {
        const types = await fetchPokemonTypes(id, signal);
        results[id] = types;
      } catch (error) {
        console.warn(error);
        results[id] = [];
      }
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, pending.length) }, worker);
  await Promise.all(workers);
  return results;
};
