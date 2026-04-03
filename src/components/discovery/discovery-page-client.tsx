'use client'

import { useEffect, useRef, useState } from 'react'
import type { DiscoveryFilters, DiscoveryPayload } from '@/lib/types/discovery'
import Hero from '@/components/discovery/hero'
import SearchPanel from '@/components/discovery/search-panel'
import EventsGrid from '@/components/discovery/events-grid'
import Pagination from '@/components/discovery/pagination'
import EventDetail from '@/components/discovery/event-detail'
import { discoveryCopy } from '@/lib/discovery/copy'
import { discoveryParams } from '@/lib/discovery/params'

const CTA_PLACEHOLDER_MESSAGE = discoveryCopy.status.ctaPlaceholder
const MOBILE_DETAIL_BREAKPOINT_QUERY = '(max-width: 1100px)'

type DiscoveryPageClientProps = {
  initialData: DiscoveryPayload
}

export default function DiscoveryPageClient({ initialData }: DiscoveryPageClientProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [data, setData] = useState(initialData)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<DiscoveryPayload['items'][number] | null>(null)
  const [filters, setFilters] = useState<DiscoveryFilters>({
    type: null,
    leaders: [],
    place: 'all',
    weekend: false,
    nearby: false,
    page: initialData.page
  })
  const latestRequestId = useRef(0)
  const filtersRef = useRef(filters)
  const detailSlotRef = useRef<HTMLDivElement | null>(null)
  const shouldScrollDetailIntoViewRef = useRef(false)

  useEffect(() => {
    filtersRef.current = filters
  }, [filters])

  useEffect(() => {
    if (!selectedEvent) {
      return
    }

    const refreshedSelection = data.items.find((event) => event.id === selectedEvent.id)

    if (refreshedSelection) {
      setSelectedEvent(refreshedSelection)
    }
  }, [data.items, selectedEvent])

  useEffect(() => {
    if (!selectedEvent || !shouldScrollDetailIntoViewRef.current) {
      return
    }

    shouldScrollDetailIntoViewRef.current = false

    if (typeof window.matchMedia !== 'function') {
      return
    }

    if (!window.matchMedia(MOBILE_DETAIL_BREAKPOINT_QUERY).matches) {
      return
    }

    detailSlotRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [selectedEvent])

  const buildQueryParams = (nextFilters: DiscoveryFilters) => {
    const params = new URLSearchParams()

    if (nextFilters.type) {
      params.set('type', nextFilters.type)
    }

    if (nextFilters.leaders.length > 0) {
      params.set('leaders', nextFilters.leaders.join(','))
    }

    if (nextFilters.place !== 'all') {
      params.set('place', nextFilters.place)
    }

    if (nextFilters.weekend) {
      params.set('weekend', 'true')
    }

    if (nextFilters.nearby) {
      params.set('nearby', 'true')
    }

    params.set('page', String(nextFilters.page))

    return params
  }

  const fetchData = async (currentFilters: DiscoveryFilters, nextFilters: DiscoveryFilters) => {
    const requestId = latestRequestId.current + 1
    latestRequestId.current = requestId

    setErrorMessage(null)

    try {
      const endpoint = new URL(
        `/api/events?${buildQueryParams(nextFilters).toString()}`,
        window.location.origin
      )
      const response = await fetch(endpoint.toString())

      if (requestId !== latestRequestId.current) {
        return
      }

      if (!response.ok) {
        throw new Error('failed-to-fetch-events')
      }

      const payload = (await response.json()) as DiscoveryPayload
      setData(payload)
      setFilters((activeFilters) => {
        if (requestId !== latestRequestId.current) {
          return activeFilters
        }

        const syncedFilters = {
          ...activeFilters,
          page: payload.page
        }

        filtersRef.current = syncedFilters
        return syncedFilters
      })
    } catch {
      if (requestId !== latestRequestId.current) {
        return
      }

      filtersRef.current = currentFilters
      setFilters(currentFilters)
      setErrorMessage(discoveryCopy.status.fetchError)
      return
    }
  }

  const areFiltersEqual = (left: DiscoveryFilters, right: DiscoveryFilters) => {
    return (
      left.type === right.type &&
      left.place === right.place &&
      left.weekend === right.weekend &&
      left.nearby === right.nearby &&
      left.page === right.page &&
      left.leaders.join(',') === right.leaders.join(',')
    )
  }

  const updateFilters = (updater: (current: DiscoveryFilters) => DiscoveryFilters) => {
    const current = filtersRef.current
    const next = updater(current)

    if (areFiltersEqual(current, next)) {
      return
    }

    filtersRef.current = next
    setFilters(next)
    void fetchData(current, next)
  }

  const closeDetailForExplorationMode = () => {
    shouldScrollDetailIntoViewRef.current = false
    setSelectedEvent(null)
  }

  const handleTypeClick = (type: string) => {
    closeDetailForExplorationMode()

    updateFilters((current) => ({
      ...current,
      type: current.type === type ? null : type,
      page: 1
    }))
  }

  const handleLeaderClick = (leaderId: string) => {
    closeDetailForExplorationMode()

    updateFilters((current) => {
      const leaderExists = current.leaders.includes(leaderId)
      const leaders = leaderExists
        ? current.leaders.filter((item) => item !== leaderId)
        : [...current.leaders, leaderId]

      return {
        ...current,
        leaders,
        page: 1
      }
    })
  }

  const handlePlaceClick = (placeSlug: string) => {
    closeDetailForExplorationMode()

    updateFilters((current) => ({
      ...current,
      place: placeSlug,
      page: 1
    }))
  }

  const handleToggleWeekend = () => {
    closeDetailForExplorationMode()

    updateFilters((current) => ({
      ...current,
      weekend: !current.weekend,
      page: 1
    }))
  }

  const handleToggleNearby = () => {
    closeDetailForExplorationMode()

    updateFilters((current) => ({
      ...current,
      nearby: !current.nearby,
      page: 1
    }))
  }

  const handleToggleSearch = () => {
    closeDetailForExplorationMode()
    setIsSearchOpen((open) => !open)
  }

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > data.pageCount || nextPage === filters.page) {
      return
    }

    updateFilters((current) => ({
      ...current,
      page: nextPage
    }))
  }

  const handleDetailsClick = (eventId: string) => {
    const event = data.items.find((item) => item.id === eventId)

    if (event) {
      shouldScrollDetailIntoViewRef.current = true
      setSelectedEvent(event)
    }
  }

  return (
    <main aria-labelledby="page-title" className="app-shell discovery-shell">
      <header className="page-header">
        <h1 id="page-title">{discoveryCopy.pageTitle}</h1>
        <p className="page-disclaimer">{discoveryParams.disclaimer}</p>
      </header>

      <div className="discovery-panel">
        <Hero
          isSearchOpen={isSearchOpen}
          weekendActive={filters.weekend}
          nearbyActive={filters.nearby}
          onToggleWeekend={handleToggleWeekend}
          onToggleNearby={handleToggleNearby}
          onToggleSearch={handleToggleSearch}
        />

        {isSearchOpen ? (
          <SearchPanel
            filterOptions={data.filterOptions}
            selectedType={filters.type}
            selectedLeaderIds={filters.leaders}
            selectedPlace={filters.place}
            onTypeClick={handleTypeClick}
            onLeaderClick={handleLeaderClick}
            onPlaceClick={handlePlaceClick}
          />
        ) : null}

        {errorMessage ? <p role="status">{errorMessage}</p> : null}

        <section
          className={`events-shell${selectedEvent ? ' has-detail' : ''}`}
          aria-label={discoveryCopy.sections.events}
        >
          {selectedEvent ? (
            <div className="events-detail-slot" ref={detailSlotRef}>
              <EventDetail event={selectedEvent} placeholderMessage={CTA_PLACEHOLDER_MESSAGE} />
            </div>
          ) : null}

          <div className="section-head">
            <h3>{discoveryCopy.sections.events}</h3>
            <p className="small">{discoveryCopy.sections.totalEventsLabel(data.total)}</p>
          </div>
          <div className="events-main">
            <EventsGrid items={data.items} onDetailsClick={handleDetailsClick} />
            <Pagination
              page={filters.page}
              pageCount={data.pageCount}
              onPrevious={() => handlePageChange(filters.page - 1)}
              onNext={() => handlePageChange(filters.page + 1)}
            />
          </div>
        </section>
      </div>
    </main>
  )
}
