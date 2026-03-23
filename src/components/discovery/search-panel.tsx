import type { DiscoveryFilterOptions } from '@/lib/types/discovery'

type SearchPanelProps = {
  filterOptions: DiscoveryFilterOptions
  selectedType: string | null
  selectedLeaderIds: string[]
  selectedPlace: string
  onTypeClick: (type: string) => void
  onLeaderClick: (leaderId: string) => void
  onPlaceClick: (placeSlug: string) => void
}

export default function SearchPanel({
  filterOptions,
  selectedType,
  selectedLeaderIds,
  selectedPlace,
  onTypeClick,
  onLeaderClick,
  onPlaceClick
}: SearchPanelProps) {
  return (
    <section id="search-panel" className="search-panel" aria-label="Search panel">
      <div>
        <h3>Kategorije</h3>
        <div className="filter-list">
          {filterOptions.types.map((type) => (
            <button
              key={type}
              type="button"
              className="filter-pill"
              data-selected={selectedType === type ? 'true' : 'false'}
              onClick={() => onTypeClick(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3>Duhovnici</h3>
        <div className="filter-list">
          {filterOptions.leaders.map((leader) => (
            <button
              key={leader.id}
              type="button"
              className="filter-pill"
              data-selected={selectedLeaderIds.includes(leader.id) ? 'true' : 'false'}
              onClick={() => onLeaderClick(leader.id)}
            >
              {leader.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3>Lokacija</h3>
        <div className="filter-list">
          <button
            type="button"
            className="filter-pill"
            data-selected={selectedPlace === 'all' ? 'true' : 'false'}
            onClick={() => onPlaceClick('all')}
          >
            Sve
          </button>
          {filterOptions.places.map((place) => (
            <button
              key={place.slug}
              type="button"
              className="filter-pill"
              data-selected={selectedPlace === place.slug ? 'true' : 'false'}
              onClick={() => onPlaceClick(place.slug)}
            >
              {place.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
