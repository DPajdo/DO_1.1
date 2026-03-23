import { useMemo, useState } from 'react'
import type { DiscoveryFilterOptions } from '@/lib/types/discovery'
import { discoveryCopy } from '@/lib/discovery/copy'

type SearchPanelProps = {
  filterOptions: DiscoveryFilterOptions
  selectedType: string | null
  selectedLeaderIds: string[]
  selectedPlace: string
  onTypeClick: (type: string) => void
  onLeaderClick: (leaderId: string) => void
  onPlaceClick: (placeSlug: string) => void
}

const TRACK_SIZE = 4

function clampPage(page: number, pageCount: number) {
  if (pageCount <= 0) {
    return 0
  }

  if (page < 0) {
    return 0
  }

  if (page >= pageCount) {
    return pageCount - 1
  }

  return page
}

function chunkArray<T>(items: T[], chunkSize: number) {
  const chunks: T[][] = []

  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize))
  }

  return chunks.length > 0 ? chunks : [[]]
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
  const [typePage, setTypePage] = useState(0)
  const [leaderPage, setLeaderPage] = useState(0)
  const [isPlaceMenuOpen, setIsPlaceMenuOpen] = useState(true)

  const typeChunks = useMemo(() => chunkArray(filterOptions.types, TRACK_SIZE), [filterOptions.types])
  const leaderChunks = useMemo(
    () => chunkArray(filterOptions.leaders, TRACK_SIZE),
    [filterOptions.leaders]
  )
  const placeOptions = useMemo(
    () => [{ slug: 'all', name: discoveryCopy.searchPanel.allPlaces }, ...filterOptions.places],
    [filterOptions.places]
  )
  const selectedPlaceLabel =
    placeOptions.find((place) => place.slug === selectedPlace)?.name ?? discoveryCopy.searchPanel.allPlaces

  const safeTypePage = clampPage(typePage, typeChunks.length)
  const safeLeaderPage = clampPage(leaderPage, leaderChunks.length)

  return (
    <section id="search-panel" className="search-panel" aria-label="Search panel">
      <div className="search-group">
        <div className="selector-head">
          <h3>{discoveryCopy.searchPanel.categories}</h3>
          <div className="arrows">
            <button
              type="button"
              className="arrow"
              onClick={() => setTypePage((current) => clampPage(current - 1, typeChunks.length))}
              disabled={safeTypePage === 0}
              aria-label="Prethodne kategorije"
            >
              ‹
            </button>
            <button
              type="button"
              className="arrow"
              onClick={() => setTypePage((current) => clampPage(current + 1, typeChunks.length))}
              disabled={safeTypePage >= typeChunks.length - 1}
              aria-label="Sljedeće kategorije"
            >
              ›
            </button>
          </div>
        </div>
        <div className="selector-track">
          {typeChunks[safeTypePage].map((type) => (
            <button
              key={type}
              type="button"
              className="selector"
              data-selected={selectedType === type ? 'true' : 'false'}
              onClick={() => onTypeClick(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="search-group">
        <div className="selector-head">
          <h3>{discoveryCopy.searchPanel.leaders}</h3>
          <div className="arrows">
            <button
              type="button"
              className="arrow"
              onClick={() => setLeaderPage((current) => clampPage(current - 1, leaderChunks.length))}
              disabled={safeLeaderPage === 0}
              aria-label="Prethodni duhovnici"
            >
              ‹
            </button>
            <button
              type="button"
              className="arrow"
              onClick={() => setLeaderPage((current) => clampPage(current + 1, leaderChunks.length))}
              disabled={safeLeaderPage >= leaderChunks.length - 1}
              aria-label="Sljedeći duhovnici"
            >
              ›
            </button>
          </div>
        </div>
        <div className="selector-track">
          {leaderChunks[safeLeaderPage].map((leader) => (
            <button
              key={leader.id}
              type="button"
              className="selector"
              data-selected={selectedLeaderIds.includes(leader.id) ? 'true' : 'false'}
              onClick={() => onLeaderClick(leader.id)}
            >
              {leader.name}
            </button>
          ))}
        </div>
      </div>

      <div className="search-group">
        <div className="selector-head">
          <h3>{discoveryCopy.searchPanel.places}</h3>
        </div>
        <div className="location-row">
          <button
            type="button"
            className="location-btn"
            aria-expanded={isPlaceMenuOpen}
            aria-controls="location-menu"
            onClick={() => setIsPlaceMenuOpen((open) => !open)}
          >
            Lokacija: <span>{selectedPlaceLabel}</span> <span aria-hidden="true">▾</span>
          </button>
        </div>
        <div id="location-menu" className={`location-menu${isPlaceMenuOpen ? ' open' : ''}`}>
          {placeOptions.map((place) => (
            <button
              key={place.slug}
              type="button"
              className="location-pill"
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
