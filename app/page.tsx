import Image from "next/image";
import Link from "next/link";

import {
  formatLabel,
  getPokemonByNameOrId,
  getPokemonPage,
  getTypeClass,
} from "@/lib/pokeapi";

type HomeProps = {
  searchParams: Promise<{
    page?: string;
    search?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { page, search } = await searchParams;
  const currentPage = Number(page) > 0 ? Number(page) : 1;
  const searchTerm = search?.trim() ?? "";
  const isSearching = searchTerm.length > 0;

  const pageData = isSearching ? null : await getPokemonPage(currentPage);
  const searchedPokemon = isSearching
    ? await getPokemonByNameOrId(searchTerm)
    : null;

  const pokemonList = searchedPokemon
    ? [
        {
          id: searchedPokemon.id,
          name: searchedPokemon.name,
          image: searchedPokemon.artwork || searchedPokemon.image,
          types: searchedPokemon.types,
        },
      ]
    : pageData?.pokemon ?? [];

  return (
    <main className="page-shell">
      <section className="hero-simple">
        <p className="eyebrow">Next.js + PokeAPI</p>
        <h1>Pokedex</h1>
        <form className="search-bar hero-search" action="/">
          <input
            type="text"
            name="search"
            placeholder="Buscar por nome ou ID"
            defaultValue={searchTerm}
            aria-label="Buscar Pokemon por nome ou ID"
          />
          <button type="submit">Buscar</button>
        </form>

        <div className="hero-actions">
          <span className="hero-badge">Busca inteligente</span>
          <span className="hero-badge">Rota /pokemon/[id]</span>
          <span className="hero-badge">Paginacao</span>
        </div>
      </section>

      <section className="catalog-panel panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {isSearching ? "Resultado da busca" : "Catalogo principal"}
            </span>
            <h2>
              {isSearching
                ? searchedPokemon
                  ? `1 Pokemon encontrado para "${searchTerm}"`
                  : `Nenhum Pokemon encontrado para "${searchTerm}"`
                : `${pageData?.totalCount ?? 0} Pokemon disponiveis`}
            </h2>
          </div>

          {isSearching ? (
            <Link className="ghost-link" href="/" scroll={false}>
              Limpar busca
            </Link>
          ) : (
            <span className="page-indicator">
              Pagina {pageData?.page} de {pageData?.totalPages}
            </span>
          )}
        </div>

        {pokemonList.length > 0 ? (
          <div className="pokemon-grid">
            {pokemonList.map((pokemon) => (
              <Link
                key={pokemon.id}
                href={`/pokemon/${pokemon.id}`}
                className="pokemon-card"
              >
                <div className="card-topline">
                  <span>#{pokemon.id.toString().padStart(3, "0")}</span>
                  <span>Ver detalhes</span>
                </div>
                <Image
                  src={pokemon.image}
                  alt={formatLabel(pokemon.name)}
                  className="pokemon-image"
                  width={240}
                  height={240}
                  priority={currentPage === 1 && pokemon.id <= 4}
                />
                <h3>{formatLabel(pokemon.name)}</h3>
                {pokemon.types.length > 0 ? (
                  <div className="type-row">
                    {pokemon.types.map((type) => (
                      <span
                        key={type}
                        className={`type-pill ${getTypeClass(type)}`}
                      >
                        {formatLabel(type)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="card-hint">Abra para ver tipos e stats</span>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>Nada por aqui ainda.</h3>
            <p>
              Tente buscar por outro nome ou ID, como <strong>25</strong> ou{" "}
              <strong>pikachu</strong>.
            </p>
          </div>
        )}

        {!isSearching && pageData && (
          <div className="pagination">
            <Link
              href={currentPage > 1 ? `/?page=${currentPage - 1}` : "/"}
              scroll={false}
              className={`page-link ${currentPage === 1 ? "disabled" : ""}`}
              aria-disabled={currentPage === 1}
              tabIndex={currentPage === 1 ? -1 : 0}
            >
              Anterior
            </Link>
            <Link
              href={
                currentPage < pageData.totalPages
                  ? `/?page=${currentPage + 1}`
                  : `/?page=${pageData.totalPages}`
              }
              scroll={false}
              className={`page-link ${
                currentPage >= pageData.totalPages ? "disabled" : ""
              }`}
              aria-disabled={currentPage >= pageData.totalPages}
              tabIndex={currentPage >= pageData.totalPages ? -1 : 0}
            >
              Proxima
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
