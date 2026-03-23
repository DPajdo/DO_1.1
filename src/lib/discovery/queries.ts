import { getWeekendRange } from '@/lib/discovery/weekend'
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

const NEARBY_PLACE_SLUG = 'zagreb'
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

function buildEventsResource(
  filters: DiscoveryFilters,
  context: QueryFilterContext,
  options: { includePagination: boolean; page: number }
) {
  const params = new URLSearchParams({
    select: 'id,title,type,place_id,venue,start_date,end_date,date_label,description',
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
    leaders: [...leaders].sort(sortByName).map((leader) => ({ id: leader.id, name: leader.name })),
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
      endDate: event.end_date
    }
  })
}

function parseIsoDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`)
}

function addUtcDays(date: Date, days: number) {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + days)

  return next
}

function eventTouchesWeekend(startDate: string, endDate: string) {
  let cursor = parseIsoDate(startDate)
  const end = parseIsoDate(endDate)

  while (cursor <= end) {
    const day = cursor.getUTCDay()

    if (day === 0 || day === 6) {
      return true
    }

    cursor = addUtcDays(cursor, 1)
  }

  return false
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

async function resolveWeekendFallbackEventIds(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  filters: DiscoveryFilters,
  context: Pick<QueryFilterContext, 'placeIds' | 'eventIds'>
) {
  const params = new URLSearchParams({
    select: 'id,start_date,end_date',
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

  const rows = await supabase.fetchRows<{ id: string; start_date: string; end_date: string }>(
    `events?${params.toString()}`
  )

  return rows
    .filter((row) => eventTouchesWeekend(row.start_date, row.end_date))
    .map((row) => row.id)
}

async function resolvePlaceIds(
  filters: DiscoveryFilters,
  allPlaces: DiscoveryDatabasePlaceRow[]
): Promise<string[] | undefined> {
  const requestedPlace = filters.place !== 'all' ? filters.place : null
  const nearbyPlace = filters.nearby ? NEARBY_PLACE_SLUG : null

  if (!requestedPlace && !nearbyPlace) {
    return undefined
  }

  if (requestedPlace && nearbyPlace && requestedPlace !== nearbyPlace) {
    return []
  }

  const targetSlug = nearbyPlace ?? requestedPlace

  if (!targetSlug) {
    return undefined
  }

  return allPlaces.filter((place) => place.slug === targetSlug).map((place) => place.id)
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
  const placeIds = await resolvePlaceIds(filters, places)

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
    { includePagination: true, page }
  )

  let { rows: events, total } = await supabase.fetchRowsWithCount<DiscoveryDatabaseEventRow>(eventsResource)

  if (filters.weekend && total === 0) {
    const weekendFallbackEventIds = await resolveWeekendFallbackEventIds(supabase, filters, {
      placeIds,
      eventIds: filteredEventIds
    })

    if (weekendFallbackEventIds.length > 0) {
      const fallbackResource = buildEventsResource(
        filters,
        {
          placeIds,
          eventIds: uniqueStrings(weekendFallbackEventIds)
        },
        { includePagination: true, page }
      )
      const fallbackResponse = await supabase.fetchRowsWithCount<DiscoveryDatabaseEventRow>(fallbackResource)
      events = fallbackResponse.rows
      total = fallbackResponse.total
    }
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
