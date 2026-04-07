import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  formatLabel,
  getPokemonDetail,
  getTypeClass,
} from "@/lib/pokeapi";

type PokemonDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: PokemonDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const pokemon = await getPokemonDetail(id).catch(() => null);

  if (!pokemon) {
    return {
      title: "Pokemon nao encontrado | Pokedex",
    };
  }

  return {
    title: `${formatLabel(pokemon.name)} | Pokedex`,
    description: `Detalhes completos do Pokemon #${pokemon.id}.`,
  };
}

export default async function PokemonDetailPage({
  params,
}: PokemonDetailPageProps) {
  const { id } = await params;
  const pokemon = await getPokemonDetail(id).catch(() => null);

  if (!pokemon) {
    notFound();
  }

  return (
    <main className="page-shell">
      <div className="hero-grid">
        <section className="hero-copy panel">
          <Link className="back-link" href="/">
            Voltar para a listagem
          </Link>

          <p className="eyebrow">Pokemon #{pokemon.id.toString().padStart(3, "0")}</p>
          <h1>{formatLabel(pokemon.name)}</h1>
          <p className="hero-description">
            Uma ficha completa com estatisticas, habilidades e movimentos
            principais para explorar esse Pokemon em detalhes.
          </p>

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

          <div className="stats-grid compact">
            <article className="mini-stat">
              <span>Altura</span>
              <strong>{pokemon.height.toFixed(1)} m</strong>
            </article>
            <article className="mini-stat">
              <span>Peso</span>
              <strong>{pokemon.weight.toFixed(1)} kg</strong>
            </article>
            <article className="mini-stat">
              <span>Habilidades</span>
              <strong>{pokemon.abilities.length}</strong>
            </article>
          </div>
        </section>

        <section className="panel showcase-card">
          <div className="showcase-glow" />
          <Image
            className="showcase-image"
            src={pokemon.artwork || pokemon.image}
            alt={formatLabel(pokemon.name)}
            width={320}
            height={320}
          />
        </section>
      </div>

      <section className="details-grid">
        <article className="panel">
          <div className="section-heading">
            <span className="eyebrow">Base stats</span>
            <h2>Atributos</h2>
          </div>

          <div className="stat-bars">
            {pokemon.stats.map((stat) => (
              <div key={stat.name} className="stat-row">
                <span>{formatLabel(stat.name)}</span>
                <div className="stat-track">
                  <div
                    className="stat-fill"
                    style={{ width: `${Math.min((stat.value / 180) * 100, 100)}%` }}
                  />
                </div>
                <strong>{stat.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="section-heading">
            <span className="eyebrow">Kit</span>
            <h2>Habilidades</h2>
          </div>

          <div className="chip-grid">
            {pokemon.abilities.map((ability) => (
              <span key={ability} className="info-chip">
                {formatLabel(ability)}
              </span>
            ))}
          </div>
        </article>

        <article className="panel details-span">
          <div className="section-heading">
            <span className="eyebrow">Moveset</span>
            <h2>Movimentos em destaque</h2>
          </div>

          <div className="moves-grid">
            {pokemon.moves.map((move) => (
              <div key={`${move.name}-${move.level}`} className="move-card">
                <span>{formatLabel(move.name)}</span>
                <strong>Nivel {move.level}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
