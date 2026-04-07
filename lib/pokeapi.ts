const API_BASE = "https://pokeapi.co/api/v2";
const PAGE_SIZE = 12;

export type PokemonListItem = {
  id: number;
  name: string;
  image: string;
  types: string[];
};

export type PokemonStat = {
  name: string;
  value: number;
};

export type PokemonMove = {
  name: string;
  level: number;
};

export type PokemonDetail = {
  id: number;
  name: string;
  image: string;
  artwork: string;
  types: string[];
  height: number;
  weight: number;
  abilities: string[];
  stats: PokemonStat[];
  moves: PokemonMove[];
};

type PokemonApiResponse = {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{
    type: {
      name: string;
    };
  }>;
  abilities: Array<{
    ability: {
      name: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
  moves: Array<{
    move: {
      name: string;
    };
    version_group_details: Array<{
      level_learned_at: number;
    }>;
  }>;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
      };
    };
  };
};

type PokemonListResponse = {
  count: number;
  results: Array<{
    name: string;
    url: string;
  }>;
};

function extractPokemonId(url: string) {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);

  if (!match) {
    throw new Error(`Unable to extract Pokemon id from url: ${url}`);
  }

  return Number(match[1]);
}

function getPokemonArtwork(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

async function fetchJson<T>(path: string) {
  const response = await fetch(`${API_BASE}${path}`, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`PokeAPI request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

function formatPokemon(apiPokemon: PokemonApiResponse): PokemonDetail {
  const artwork =
    apiPokemon.sprites.other?.["official-artwork"]?.front_default ??
    apiPokemon.sprites.front_default ??
    "";

  return {
    id: apiPokemon.id,
    name: apiPokemon.name,
    image: apiPokemon.sprites.front_default ?? artwork,
    artwork,
    types: apiPokemon.types.map(({ type }) => type.name),
    height: apiPokemon.height / 10,
    weight: apiPokemon.weight / 10,
    abilities: apiPokemon.abilities.map(({ ability }) => ability.name),
    stats: apiPokemon.stats.map(({ base_stat, stat }) => ({
      name: stat.name,
      value: base_stat,
    })),
    moves: apiPokemon.moves
      .map(({ move, version_group_details }) => ({
        name: move.name,
        level: version_group_details[0]?.level_learned_at ?? 0,
      }))
      .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
      .slice(0, 6),
  };
}

export function formatLabel(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getTypeClass(type: string) {
  return `type-${type}`;
}

export async function getPokemonByNameOrId(query: string) {
  try {
    const pokemon = await fetchJson<PokemonApiResponse>(
      `/pokemon/${query.toLowerCase()}`
    );

    return formatPokemon(pokemon);
  } catch {
    return null;
  }
}

export async function getPokemonDetail(nameOrId: string) {
  const pokemon = await fetchJson<PokemonApiResponse>(
    `/pokemon/${nameOrId.toLowerCase()}`
  );

  return formatPokemon(pokemon);
}

export async function getPokemonPage(page: number) {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const offset = (safePage - 1) * PAGE_SIZE;
  const data = await fetchJson<PokemonListResponse>(
    `/pokemon?limit=${PAGE_SIZE}&offset=${offset}`
  );

  const pokemon = data.results.map(
    ({ name, url }) =>
      ({
        id: extractPokemonId(url),
        name,
        image: getPokemonArtwork(extractPokemonId(url)),
        types: [],
      }) satisfies PokemonListItem
  );

  return {
    page: safePage,
    pageSize: PAGE_SIZE,
    totalCount: data.count,
    totalPages: Math.ceil(data.count / PAGE_SIZE),
    pokemon,
  };
}
