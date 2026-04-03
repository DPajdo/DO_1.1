import {
  DISCOVERY_PAGE_SIZE,
  type DiscoveryDatabaseEventLeaderRow,
  type DiscoveryDatabaseEventRow,
  type DiscoveryDatabaseLeaderRow,
  type DiscoveryDatabasePlaceRow,
  type DiscoveryEventSummary,
  type DiscoveryFilterOptions,
  type DiscoveryPayload,
  type DiscoveryRepository,
  type DiscoveryDatabaseSnapshot
} from '@/lib/types/discovery'
import { orderLeadersForFilter } from '@/lib/discovery/leader-order'

type LoadInitialDiscoveryPayloadOptions = {
  repository?: DiscoveryRepository
}

type SupabaseReadConfig = {
  url: string
  apiKey: string
}

function isMissingOptionalEventColumnError(error: unknown) {
  if (!(error instanceof Error)) {
    return false
  }

  return /start_time|end_time|image_url/i.test(error.message)
}

function sortByDateThenTitle(a: { start_date: string; title: string }, b: { start_date: string; title: string }) {
  return a.start_date.localeCompare(b.start_date) || a.title.localeCompare(b.title, 'hr')
}

function sortByName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name, 'hr')
}

const defaultDiscoveryRepository: DiscoveryRepository = {
  loadSnapshot: loadDiscoveryDatabaseSnapshot
}

function getSupabaseReadConfig(): SupabaseReadConfig {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    throw new Error('Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL')
  }

  if (!apiKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  return {
    url: url.replace(/\/$/, ''),
    apiKey
  }
}

async function fetchRows<T>(config: SupabaseReadConfig, resource: string): Promise<T[]> {
  const response = await fetch(`${config.url}/rest/v1/${resource}`, {
    cache: 'no-store',
    headers: {
      apikey: config.apiKey,
      Authorization: `Bearer ${config.apiKey}`
    }
  })

  if (!response.ok) {
    throw new Error(`Supabase read failed for ${resource}: ${await response.text()}`)
  }

  return (await response.json()) as T[]
}

async function fetchEventRows(config: SupabaseReadConfig): Promise<DiscoveryDatabaseEventRow[]> {
  try {
    return await fetchRows<DiscoveryDatabaseEventRow>(
      config,
      'events?select=id,title,type,place_id,venue,start_date,end_date,start_time,end_time,date_label,description,image_url'
    )
  } catch (error) {
    if (!isMissingOptionalEventColumnError(error)) {
      throw error
    }

    return fetchRows<DiscoveryDatabaseEventRow>(
      config,
      'events?select=id,title,type,place_id,venue,start_date,end_date,date_label,description'
    )
  }
}

export async function loadDiscoveryDatabaseSnapshot(): Promise<DiscoveryDatabaseSnapshot> {
  const config = getSupabaseReadConfig()
  const [places, leaders, events, eventLeaders] = await Promise.all([
    fetchRows<DiscoveryDatabasePlaceRow>(config, 'places?select=id,name,slug'),
    fetchRows<DiscoveryDatabaseLeaderRow>(config, 'leaders?select=id,name'),
    fetchEventRows(config),
    fetchRows<DiscoveryDatabaseEventLeaderRow>(config, 'event_leaders?select=event_id,leader_id')
  ])

  return {
    places,
    leaders,
    events,
    eventLeaders
  }
}

function buildFilterOptions(snapshot: DiscoveryDatabaseSnapshot): DiscoveryFilterOptions {
  const types = [...new Set(snapshot.events.map((event) => event.type))].sort((a, b) => a.localeCompare(b, 'hr'))
  const leaders = orderLeadersForFilter(snapshot.leaders).map((leader) => ({
    id: leader.id,
    name: leader.name
  }))
  const places = [...snapshot.places].sort(sortByName).map((place) => ({ slug: place.slug, name: place.name }))

  return { types, leaders, places }
}

function buildEventSummaries(snapshot: DiscoveryDatabaseSnapshot): DiscoveryEventSummary[] {
  const placesById = new Map(snapshot.places.map((place) => [place.id, place]))
  const leadersById = new Map(snapshot.leaders.map((leader) => [leader.id, leader]))
  const leaderIdsByEventId = new Map<string, string[]>()

  snapshot.eventLeaders.forEach((eventLeader) => {
    const ids = leaderIdsByEventId.get(eventLeader.event_id) ?? []
    ids.push(eventLeader.leader_id)
    leaderIdsByEventId.set(eventLeader.event_id, ids)
  })

  return [...snapshot.events]
    .sort(sortByDateThenTitle)
    .map((event) => {
      const place = placesById.get(event.place_id)

      if (!place) {
        throw new Error(`Missing place row for event ${event.id}`)
      }

      const leaders = (leaderIdsByEventId.get(event.id) ?? []).map((leaderId) => {
        const leader = leadersById.get(leaderId)

        if (!leader) {
          throw new Error(`Missing leader row for event ${event.id} and leader ${leaderId}`)
        }

        return leader.name
      })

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

export async function loadInitialDiscoveryPayload(
  options: LoadInitialDiscoveryPayloadOptions = {}
): Promise<DiscoveryPayload> {
  const repository = options.repository ?? defaultDiscoveryRepository
  const snapshot = await repository.loadSnapshot()
  const allItems = buildEventSummaries(snapshot)
  const items = allItems.slice(0, DISCOVERY_PAGE_SIZE)

  return {
    items,
    page: 1,
    pageCount: allItems.length === 0 ? 0 : Math.ceil(allItems.length / DISCOVERY_PAGE_SIZE),
    total: allItems.length,
    filterOptions: buildFilterOptions(snapshot)
  }
}
