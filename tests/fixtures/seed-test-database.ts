import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

import { seedDiscoveryData } from '../../scripts/seed-discovery-data'
import { loadDiscoveryDatabaseSnapshot } from '@/lib/discovery/load-initial-payload'
import { loadSeedArtifact, type DiscoverySeedArtifact } from '@/lib/discovery/seed-artifact'
import type {
  DiscoveryDatabaseSnapshot,
  DiscoveryRepository
} from '@/lib/types/discovery'

type SupabaseWriteConfig = {
  url: string
  serviceRoleKey: string
}

function hydrateSupabaseEnvFromDotEnvLocal() {
  const hasUrl = Boolean(process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)
  const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)

  if (hasUrl && hasServiceRole) {
    return
  }

  const envPath = resolve(process.cwd(), '.env.local')

  if (!existsSync(envPath)) {
    return
  }

  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/)

  lines.forEach((line) => {
    const trimmed = line.trim()

    if (!trimmed || trimmed.startsWith('#')) {
      return
    }

    const equalsIndex = trimmed.indexOf('=')

    if (equalsIndex <= 0) {
      return
    }

    const key = trimmed.slice(0, equalsIndex).trim()
    const rawValue = trimmed.slice(equalsIndex + 1).trim()

    if (!(key.startsWith('SUPABASE_') || key.startsWith('NEXT_PUBLIC_SUPABASE_'))) {
      return
    }

    if (process.env[key]) {
      return
    }

    const unwrapped = rawValue.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1')
    process.env[key] = unwrapped
  })
}

export type SeededTestDiscoveryRepository = DiscoveryRepository & {
  snapshot: DiscoveryDatabaseSnapshot
}

function getSupabaseWriteConfig(): SupabaseWriteConfig {
  hydrateSupabaseEnvFromDotEnvLocal()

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

function toStableUuid(scope: string, artifactId: string) {
  const hash = createHash('sha1').update(`${scope}:${artifactId}`).digest('hex')
  const chars = hash.slice(0, 32).split('')

  chars[12] = '5'
  chars[16] = ((Number.parseInt(chars[16] ?? '0', 16) & 0x3) | 0x8).toString(16)

  return `${chars.slice(0, 8).join('')}-${chars.slice(8, 12).join('')}-${chars.slice(12, 16).join('')}-${chars.slice(16, 20).join('')}-${chars.slice(20, 32).join('')}`
}

function buildSeededIdSets(seed: DiscoverySeedArtifact) {
  return {
    placeIds: new Set(seed.places.map((place) => toStableUuid('place', place.id))),
    leaderIds: new Set(seed.leaders.map((leader) => toStableUuid('leader', leader.id))),
    eventIds: new Set(seed.events.map((event) => toStableUuid('event', event.id)))
  }
}

function filterSnapshotToSeededRows(
  snapshot: DiscoveryDatabaseSnapshot,
  seededIds: ReturnType<typeof buildSeededIdSets>
): DiscoveryDatabaseSnapshot {
  return {
    places: snapshot.places.filter((place) => seededIds.placeIds.has(place.id)),
    leaders: snapshot.leaders.filter((leader) => seededIds.leaderIds.has(leader.id)),
    events: snapshot.events.filter((event) => seededIds.eventIds.has(event.id)),
    eventLeaders: snapshot.eventLeaders.filter(
      (eventLeader) => seededIds.eventIds.has(eventLeader.event_id) && seededIds.leaderIds.has(eventLeader.leader_id)
    )
  }
}

export async function updateEventTitle(eventId: string, title: string) {
  const config = getSupabaseWriteConfig()
  const response = await fetch(`${config.url}/rest/v1/events?id=eq.${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.serviceRoleKey,
      Authorization: `Bearer ${config.serviceRoleKey}`,
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({ title })
  })

  if (!response.ok) {
    throw new Error(`Failed to update event ${eventId}: ${await response.text()}`)
  }
}

export async function seedTestDatabase(): Promise<SeededTestDiscoveryRepository> {
  hydrateSupabaseEnvFromDotEnvLocal()

  const seed = await loadSeedArtifact()
  const seededIds = buildSeededIdSets(seed)

  await seedDiscoveryData({
    loadSeed: async () => seed
  })

  const loadSnapshot = async () => {
    const snapshot = await loadDiscoveryDatabaseSnapshot()

    return filterSnapshotToSeededRows(snapshot, seededIds)
  }

  const snapshot = await loadSnapshot()

  return {
    snapshot,
    loadSnapshot
  }
}
