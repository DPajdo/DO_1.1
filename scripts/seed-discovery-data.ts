import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

import { loadSeedArtifact, type DiscoverySeedArtifact } from '../src/lib/discovery/seed-artifact'

type SeedTable = 'places' | 'leaders' | 'events' | 'event_leaders'

type SeedRow = Record<string, unknown>

type UpsertTable = (table: SeedTable, rows: SeedRow[]) => Promise<number>

type SeedDiscoveryDataOptions = {
  loadSeed?: () => Promise<DiscoverySeedArtifact>
  upsertTable?: UpsertTable
}

export type SeedDiscoveryResult = {
  insertedPlaces: number
  insertedLeaders: number
  insertedEvents: number
  insertedEventLeaders: number
  multiLeaderEventCount: number
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url) {
    throw new Error('Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL')
  }

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY')
  }

  return {
    url: url.replace(/\/$/, ''),
    serviceRoleKey
  }
}

function getConflictTarget(table: SeedTable) {
  switch (table) {
    case 'event_leaders':
      return 'event_id,leader_id'
    default:
      return 'id'
  }
}

function toStableUuid(scope: string, artifactId: string) {
  const hash = createHash('sha1').update(`${scope}:${artifactId}`).digest('hex')
  const chars = hash.slice(0, 32).split('')

  chars[12] = '5'
  chars[16] = ((Number.parseInt(chars[16] ?? '0', 16) & 0x3) | 0x8).toString(16)

  return `${chars.slice(0, 8).join('')}-${chars.slice(8, 12).join('')}-${chars.slice(12, 16).join('')}-${chars.slice(16, 20).join('')}-${chars.slice(20, 32).join('')}`
}

async function upsertViaSupabaseRest(table: SeedTable, rows: SeedRow[]) {
  if (rows.length === 0) {
    return 0
  }

  const { url, serviceRoleKey } = getSupabaseConfig()
  const response = await fetch(
    `${url}/rest/v1/${table}?on_conflict=${encodeURIComponent(getConflictTarget(table))}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify(rows)
    }
  )

  if (!response.ok) {
    throw new Error(`Supabase upsert failed for ${table}: ${await response.text()}`)
  }

  const inserted = (await response.json()) as unknown[]

  return inserted.length
}

function countMultiLeaderEvents(seed: DiscoverySeedArtifact) {
  const counts = new Map<string, number>()

  seed.eventLeaders.forEach((link) => {
    counts.set(link.eventId, (counts.get(link.eventId) ?? 0) + 1)
  })

  return [...counts.values()].filter((count) => count >= 2).length
}

function mapSeedRows(seed: DiscoverySeedArtifact) {
  const placeIdMap = new Map(seed.places.map((place) => [place.id, toStableUuid('place', place.id)]))
  const leaderIdMap = new Map(seed.leaders.map((leader) => [leader.id, toStableUuid('leader', leader.id)]))
  const eventIdMap = new Map(seed.events.map((event) => [event.id, toStableUuid('event', event.id)]))

  return {
    places: seed.places.map((place) => ({
      id: placeIdMap.get(place.id),
      name: place.name,
      slug: place.slug
    })),
    leaders: seed.leaders.map((leader) => ({
      id: leaderIdMap.get(leader.id),
      name: leader.name
    })),
    events: seed.events.map((event) => ({
      id: eventIdMap.get(event.id),
      title: event.title,
      type: event.type,
      place_id: placeIdMap.get(event.placeId),
      venue: event.venue,
      start_date: event.startDate,
      end_date: event.endDate,
      date_label: event.dateLabel,
      description: event.description
    })),
    eventLeaders: seed.eventLeaders.map((link) => ({
      event_id: eventIdMap.get(link.eventId),
      leader_id: leaderIdMap.get(link.leaderId)
    }))
  }
}

function countMultiLeaderEventRows(rows: SeedRow[]) {
  const counts = new Map<string, number>()

  rows.forEach((row) => {
    const eventId = String(row.event_id)
    counts.set(eventId, (counts.get(eventId) ?? 0) + 1)
  })

  return [...counts.values()].filter((count) => count >= 2).length
}

export async function seedDiscoveryData(
  options: SeedDiscoveryDataOptions = {}
): Promise<SeedDiscoveryResult> {
  const loadSeed = options.loadSeed ?? loadSeedArtifact
  const upsertTable = options.upsertTable ?? upsertViaSupabaseRest
  const seed = await loadSeed()
  const rows = mapSeedRows(seed)

  const insertedPlaces = await upsertTable('places', rows.places)
  const insertedLeaders = await upsertTable('leaders', rows.leaders)
  const insertedEvents = await upsertTable('events', rows.events)
  const insertedEventLeaders = await upsertTable('event_leaders', rows.eventLeaders)

  return {
    insertedPlaces,
    insertedLeaders,
    insertedEvents,
    insertedEventLeaders,
    multiLeaderEventCount: countMultiLeaderEventRows(rows.eventLeaders)
  }
}

async function main() {
  const result = await seedDiscoveryData()

  console.log(JSON.stringify(result, null, 2))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown seed error'
    console.error(message)
    process.exitCode = 1
  })
}
