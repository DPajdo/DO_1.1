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
  const [placePage, setPlacePage] = useState(0)

  const typeChunks = useMemo(() => chunkArray(filterOptions.types, TRACK_SIZE), [filterOptions.types])
  const leaderChunks = useMemo(
    () => chunkArray(filterOptions.leaders, TRACK_SIZE),
    [filterOptions.leaders]
  )
  const placeOptions = useMemo(
    () => [{ slug: 'all', name: discoveryCopy.searchPanel.allPlaces }, ...filterOptions.places],
    [filterOptions.places]
  )
  const placeChunks = useMemo(() => chunkArray(placeOptions, TRACK_SIZE), [placeOptions])

  const safeTypePage = clampPage(typePage, typeChunks.length)
  const safeLeaderPage = clampPage(leaderPage, leaderChunks.length)
  const safePlacePage = clampPage(placePage, placeChunks.length)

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
          <div className="arrows">
            <button
              type="button"
              className="arrow"
              onClick={() => setPlacePage((current) => clampPage(current - 1, placeChunks.length))}
              disabled={safePlacePage === 0}
              aria-label="Prethodne lokacije"
            >
              ‹
            </button>
            <button
              type="button"
              className="arrow"
              onClick={() => setPlacePage((current) => clampPage(current + 1, placeChunks.length))}
              disabled={safePlacePage >= placeChunks.length - 1}
              aria-label="Sljedeće lokacije"
            >
              ›
            </button>
          </div>
        </div>
        <div className="selector-track">
          {placeChunks[safePlacePage].map((place) => (
            <button
              key={place.slug}
              type="button"
              className="selector"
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
