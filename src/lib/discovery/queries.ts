import { getWeekendRange } from '@/lib/discovery/weekend'
import { discoveryParams } from '@/lib/discovery/params'
import { orderLeadersForFilter } from '@/lib/discovery/leader-order'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  DISCOVERY_PAGE_SIZE,
  type DiscoveryDatabaseEventLeaderRow,
  type DiscoveryDatabaseEventRow,
  type DiscoveryDatabaseLeaderRow,
  type DiscoveryDatabasePlaceRow,
  type DiscoveryEventSummary,
  type DiscoveryFilterOptions,
  type DiscoveryFilters,
  type DiscoveryPayload
} from '@/lib/types/discovery'

type FetchDiscoveryEventsOptions = {
  now?: Date
}

const REFERENCE_DATA_TTL_MS = 60_000

type DiscoveryReferenceData = {
  places: DiscoveryDatabasePlaceRow[]
  leaders: DiscoveryDatabaseLeaderRow[]
  eventTypes: { type: string }[]
  fetchedAt: number
}

type QueryFilterContext = {
  placeIds?: string[]
  eventIds?: string[]
  weekendRange?: { start: string; end: string }
}

let referenceDataCache: DiscoveryReferenceData | null = null

function sortByName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name, 'hr')
}

function uniqueStrings(values: string[]) {
  return [...new Set(values)]
}

function asInFilter(values: string[]) {
  return `in.(${values.join(',')})`
}

function isMissingOptionalEventColumnError(error: unknown) {
  if (!(error instanceof Error)) {
    return false
  }

  return /start_time|end_time|image_url/i.test(error.message)
}

function buildEventsResource(
  filters: DiscoveryFilters,
  context: QueryFilterContext,
  options: { includePagination: boolean; page: number; includeOptionalColumns?: boolean }
) {
  const selectColumns = options.includeOptionalColumns
    ? 'id,title,type,place_id,venue,start_date,end_date,start_time,end_time,date_label,description,image_url'
    : 'id,title,type,place_id,venue,start_date,end_date,date_label,description'

  const params = new URLSearchParams({
    select: selectColumns,
    order: 'start_date.asc,title.asc'
  })

  if (filters.type) {
    params.set('type', `eq.${filters.type}`)
  }

  if (context.placeIds && context.placeIds.length > 0) {
    params.set('place_id', asInFilter(context.placeIds))
  }

  if (context.eventIds && context.eventIds.length > 0) {
    params.set('id', asInFilter(context.eventIds))
  }

  if (context.weekendRange) {
    params.set('start_date', `lte.${context.weekendRange.end}`)
    params.set('end_date', `gte.${context.weekendRange.start}`)
  }

  if (options.includePagination) {
    const offset = (options.page - 1) * DISCOVERY_PAGE_SIZE
    params.set('limit', String(DISCOVERY_PAGE_SIZE))
    params.set('offset', String(offset))
  }

  return `events?${params.toString()}`
}

function createFilterOptions(
  places: DiscoveryDatabasePlaceRow[],
  leaders: DiscoveryDatabaseLeaderRow[],
  eventTypes: { type: string }[]
): DiscoveryFilterOptions {
  return {
    types: uniqueStrings(eventTypes.map((event) => event.type)).sort((a, b) => a.localeCompare(b, 'hr')),
    leaders: orderLeadersForFilter(leaders).map((leader) => ({ id: leader.id, name: leader.name })),
    places: [...places].sort(sortByName).map((place) => ({ slug: place.slug, name: place.name }))
  }
}

function mapEventSummaries(
  events: DiscoveryDatabaseEventRow[],
  placesById: Map<string, DiscoveryDatabasePlaceRow>,
  leadersById: Map<string, DiscoveryDatabaseLeaderRow>,
  eventLeaders: DiscoveryDatabaseEventLeaderRow[]
): DiscoveryEventSummary[] {
  const leaderIdsByEventId = new Map<string, string[]>()

  eventLeaders.forEach((eventLeader) => {
    const ids = leaderIdsByEventId.get(eventLeader.event_id) ?? []
    ids.push(eventLeader.leader_id)
    leaderIdsByEventId.set(eventLeader.event_id, ids)
  })

  return events.map((event) => {
    const place = placesById.get(event.place_id)

    if (!place) {
      throw new Error(`Missing place row for event ${event.id}`)
    }

    const leaders = (leaderIdsByEventId.get(event.id) ?? [])
      .map((leaderId) => leadersById.get(leaderId)?.name)
      .filter((name): name is string => typeof name === 'string')

    return {
      id: event.id,
      title: event.title,
      type: event.type,
      leaders,
      dateLabel: event.date_label,
      placeSlug: place.slug,
      placeName: place.name,
      venue: event.venue,
      description: event.description,
      startDate: event.start_date,
      endDate: event.end_date,
      startTime: event.start_time ?? null,
      endTime: event.end_time ?? null,
      imageUrl: event.image_url ?? null
    }
  })
}

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

function distanceKm(
  from: { lat: number; lon: number },
  to: { lat: number; lon: number }
) {
  const earthRadiusKm = 6371
  const dLat = toRadians(to.lat - from.lat)
  const dLon = toRadians(to.lon - from.lon)
  const lat1 = toRadians(from.lat)
  const lat2 = toRadians(to.lat)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2)

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function resolveNearbyPlaceSlugs(allPlaces: DiscoveryDatabasePlaceRow[]) {
  const originSlug = discoveryParams.nearby.originPlaceSlug
  const originPoint = discoveryParams.placeCoordinates[originSlug]

  if (!originPoint) {
    return new Set<string>([originSlug])
  }

  const nearbySlugs = allPlaces
    .filter((place) => {
      const point = discoveryParams.placeCoordinates[place.slug]

      if (!point) {
        return false
      }

      return distanceKm(originPoint, point) <= discoveryParams.nearby.radiusKm
    })
    .map((place) => place.slug)

  if (!nearbySlugs.includes(originSlug)) {
    nearbySlugs.push(originSlug)
  }

  return new Set(nearbySlugs)
}

async function loadReferenceData(supabase: ReturnType<typeof createSupabaseServerClient>) {
  if (referenceDataCache && Date.now() - referenceDataCache.fetchedAt < REFERENCE_DATA_TTL_MS) {
    return referenceDataCache
  }

  const [places, leaders, eventTypes] = await Promise.all([
    supabase.fetchRows<DiscoveryDatabasePlaceRow>('places?select=id,name,slug'),
    supabase.fetchRows<DiscoveryDatabaseLeaderRow>('leaders?select=id,name'),
    supabase.fetchRows<{ type: string }>('events?select=type')
  ])

  referenceDataCache = {
    places,
    leaders,
    eventTypes,
    fetchedAt: Date.now()
  }

  return referenceDataCache
}

function resolvePlaceIds(filters: DiscoveryFilters, allPlaces: DiscoveryDatabasePlaceRow[]): string[] | undefined {
  const requestedPlace = filters.place !== 'all' ? filters.place : null
  let allowedSlugs: Set<string> | null = null

  if (filters.nearby) {
    allowedSlugs = resolveNearbyPlaceSlugs(allPlaces)
  }

  if (requestedPlace) {
    if (allowedSlugs && !allowedSlugs.has(requestedPlace)) {
      return []
    }

    allowedSlugs = new Set([requestedPlace])
  }

  if (!allowedSlugs) {
    return undefined
  }

  return allPlaces.filter((place) => allowedSlugs?.has(place.slug)).map((place) => place.id)
}

export async function fetchDiscoveryEvents(
  filters: DiscoveryFilters,
  options: FetchDiscoveryEventsOptions = {}
): Promise<DiscoveryPayload> {
  const now = options.now ?? new Date()
  const page = Number.isInteger(filters.page) && filters.page > 0 ? filters.page : 1
  const supabase = createSupabaseServerClient()

  const { places, leaders, eventTypes } = await loadReferenceData(supabase)

  const filterOptions = createFilterOptions(places, leaders, eventTypes)
  const placeIds = resolvePlaceIds(filters, places)

  if (placeIds && placeIds.length === 0) {
    return {
      items: [],
      page,
      pageCount: 1,
      total: 0,
      filterOptions
    }
  }

  let filteredEventIds: string[] | undefined

  if (filters.leaders.length > 0) {
    const leaderIds = uniqueStrings(filters.leaders)
    const eventLeaderRows = await supabase.fetchRows<Pick<DiscoveryDatabaseEventLeaderRow, 'event_id'>>(
      `event_leaders?select=event_id&leader_id=${encodeURIComponent(asInFilter(leaderIds))}`
    )
    filteredEventIds = uniqueStrings(eventLeaderRows.map((row) => row.event_id))

    if (filteredEventIds.length === 0) {
      return {
        items: [],
        page,
        pageCount: 1,
        total: 0,
        filterOptions
      }
    }
  }

  const weekendRange = filters.weekend ? getWeekendRange(now) : undefined
  const eventsResource = buildEventsResource(
    filters,
    {
      placeIds,
      eventIds: filteredEventIds,
      weekendRange
    },
    { includePagination: true, page, includeOptionalColumns: true }
  )

  let events: DiscoveryDatabaseEventRow[]
  let total: number

  try {
    const result = await supabase.fetchRowsWithCount<DiscoveryDatabaseEventRow>(eventsResource)
    events = result.rows
    total = result.total
  } catch (error) {
    if (!isMissingOptionalEventColumnError(error)) {
      throw error
    }

    const fallbackResource = buildEventsResource(
      filters,
      {
        placeIds,
        eventIds: filteredEventIds,
        weekendRange
      },
      { includePagination: true, page, includeOptionalColumns: false }
    )
    const fallbackResult = await supabase.fetchRowsWithCount<DiscoveryDatabaseEventRow>(fallbackResource)
    events = fallbackResult.rows
    total = fallbackResult.total
  }

  const pageCount = Math.max(1, Math.ceil(total / DISCOVERY_PAGE_SIZE))

  if (events.length === 0) {
    return {
      items: [],
      page,
      pageCount,
      total,
      filterOptions
    }
  }

  const eventIdsForPage = uniqueStrings(events.map((event) => event.id))
  const eventLeaders = await supabase.fetchRows<DiscoveryDatabaseEventLeaderRow>(
    `event_leaders?select=event_id,leader_id&event_id=${encodeURIComponent(asInFilter(eventIdsForPage))}`
  )

  return {
    items: mapEventSummaries(events, new Map(places.map((place) => [place.id, place])), new Map(leaders.map((leader) => [leader.id, leader])), eventLeaders),
    page,
    pageCount,
    total,
    filterOptions
  }
}
