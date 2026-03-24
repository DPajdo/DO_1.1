import { discoveryCopy } from '@/lib/discovery/copy'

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
      <h2 id="hero-title">{discoveryCopy.heroTitle}</h2>
      <p>{discoveryCopy.heroDescription}</p>
      <div className="quick-filters" aria-label="Brzi filteri">
        <button
          type="button"
          className="chip"
          data-selected={weekendActive ? 'true' : 'false'}
          onClick={onToggleWeekend}
        >
          {discoveryCopy.quickFilters.weekend}
        </button>
        <button
          type="button"
          className="chip"
          data-selected={nearbyActive ? 'true' : 'false'}
          onClick={onToggleNearby}
        >
          {discoveryCopy.quickFilters.nearby}
        </button>
        <button
          type="button"
          className="chip"
          data-selected={isSearchOpen ? 'true' : 'false'}
          aria-expanded={isSearchOpen}
          aria-controls="search-panel"
          onClick={onToggleSearch}
        >
          {discoveryCopy.quickFilters.search}
        </button>
      </div>
    </section>
  )
}
