type HeroProps = {
  isSearchOpen: boolean
  weekendActive: boolean
  nearbyActive: boolean
  onToggleWeekend: () => void
  onToggleNearby: () => void
  onToggleSearch: () => void
}

export default function Hero({
  isSearchOpen,
  weekendActive,
  nearbyActive,
  onToggleWeekend,
  onToggleNearby,
  onToggleSearch
}: HeroProps) {
  return (
    <section className="discovery-hero" aria-labelledby="hero-title">
      <h2 id="hero-title">Što ima za tebe, za tvoj duhovni rast</h2>
      <p>
        Pronađi događaje koji te vode dublje u vjeru kroz vikend obnove, hodočašća i susrete u
        zajednici.
      </p>
      <div className="quick-filters" aria-label="Brzi filteri">
        <button
          type="button"
          className="chip"
          data-selected={weekendActive ? 'true' : 'false'}
          onClick={onToggleWeekend}
        >
          Ovaj vikend
        </button>
        <button
          type="button"
          className="chip"
          data-selected={nearbyActive ? 'true' : 'false'}
          onClick={onToggleNearby}
        >
          U blizini
        </button>
        <button
          type="button"
          className="chip"
          aria-expanded={isSearchOpen}
          aria-controls="search-panel"
          onClick={onToggleSearch}
        >
          Pretraži
        </button>
      </div>
    </section>
  )
}
