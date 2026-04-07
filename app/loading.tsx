export default function Loading() {
  return (
    <main className="page-shell">
      <section className="hero-simple">
        <p className="eyebrow">Next.js + PokeAPI</p>
        <h1>Pokedex</h1>
        <div className="search-bar hero-search loading-block" />
      </section>

      <section className="catalog-panel panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Carregando</span>
            <h2>Buscando Pokemon...</h2>
          </div>
        </div>

        <div className="pokemon-grid">
          {Array.from({ length: 12 }).map((_, index) => (
            <article key={index} className="pokemon-card skeleton-card">
              <div className="skeleton-line short" />
              <div className="skeleton-image" />
              <div className="skeleton-line" />
              <div className="skeleton-line medium" />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
