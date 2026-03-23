import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

type SeedPlace = {
  id: string
  name: string
  slug: string
}

type SeedLeader = {
  id: string
  name: string
}

type SeedEvent = {
  id: string
  title: string
  type: string
  placeId: string
  venue: string
  startDate: string
  endDate: string
  dateLabel: string
  description: string
}

type SeedEventLeader = {
  eventId: string
  leaderId: string
}

type RawSeedArtifact = {
  places: unknown
  leaders: unknown
  events: unknown
  eventLeaders: unknown
}

export type DiscoverySeedArtifact = {
  places: SeedPlace[]
  leaders: SeedLeader[]
  events: SeedEvent[]
  eventLeaders: SeedEventLeader[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function assertString(value: unknown, message: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(message)
  }

  return value
}

function assertIsoDate(value: unknown, message: string): string {
  const date = assertString(value, message)

  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (!match) {
    throw new Error(message)
  }

  const [, yearText, monthText, dayText] = match
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)
  const utcDate = new Date(Date.UTC(year, month - 1, day))

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    throw new Error(message)
  }

  return date
}

function assertUniqueIds<T extends { id: string }>(items: T[], field: string) {
  const seen = new Set<string>()

  items.forEach((item) => {
    if (seen.has(item.id)) {
      throw new Error(`Seed artifact field ${field} contains duplicate id ${item.id}`)
    }

    seen.add(item.id)
  })
}

function parsePlace(value: unknown, index: number): SeedPlace {
  if (!isRecord(value)) {
    throw new Error(`Invalid seed place at index ${index}`)
  }

  return {
    id: assertString(value.id, `Invalid seed place id at index ${index}`),
    name: assertString(value.name, `Invalid seed place name at index ${index}`),
    slug: assertString(value.slug, `Invalid seed place slug at index ${index}`)
  }
}

function parseLeader(value: unknown, index: number): SeedLeader {
  if (!isRecord(value)) {
    throw new Error(`Invalid seed leader at index ${index}`)
  }

  return {
    id: assertString(value.id, `Invalid seed leader id at index ${index}`),
    name: assertString(value.name, `Invalid seed leader name at index ${index}`)
  }
}

function parseEvent(value: unknown, index: number): SeedEvent {
  if (!isRecord(value)) {
    throw new Error(`Invalid seed event at index ${index}`)
  }

  if ('leaderIds' in value || 'leaders' in value) {
    throw new Error(`Seed event at index ${index} must not embed leader references`)
  }

  const startDate = assertIsoDate(value.start_date, `Invalid seed event start_date at index ${index}`)
  const endDate = assertIsoDate(value.end_date, `Invalid seed event end_date at index ${index}`)

  if (startDate > endDate) {
    throw new Error(`Seed event at index ${index} has end_date before start_date`)
  }

  return {
    id: assertString(value.id, `Invalid seed event id at index ${index}`),
    title: assertString(value.title, `Invalid seed event title at index ${index}`),
    type: assertString(value.type, `Invalid seed event type at index ${index}`),
    placeId: assertString(value.place_id, `Invalid seed event place_id at index ${index}`),
    venue: assertString(value.venue, `Invalid seed event venue at index ${index}`),
    startDate,
    endDate,
    dateLabel: assertString(value.date_label, `Invalid seed event date_label at index ${index}`),
    description: assertString(value.description, `Invalid seed event description at index ${index}`)
  }
}

function parseEventLeader(value: unknown, index: number): SeedEventLeader {
  if (!isRecord(value)) {
    throw new Error(`Invalid seed event leader at index ${index}`)
  }

  return {
    eventId: assertString(value.event_id, `Invalid seed event leader event_id at index ${index}`),
    leaderId: assertString(value.leader_id, `Invalid seed event leader leader_id at index ${index}`)
  }
}

function assertArray(value: unknown, field: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new Error(`Seed artifact field ${field} must be an array`)
  }

  return value
}

function validateRelationships(seed: DiscoverySeedArtifact) {
  const placeIds = new Set(seed.places.map((place) => place.id))
  const eventIds = new Set(seed.events.map((event) => event.id))
  const leaderIds = new Set(seed.leaders.map((leader) => leader.id))
  const seenLinks = new Set<string>()

  seed.events.forEach((event) => {
    if (!placeIds.has(event.placeId)) {
      throw new Error(`Seed event ${event.id} references unknown place ${event.placeId}`)
    }
  })

  seed.eventLeaders.forEach((link) => {
    if (!eventIds.has(link.eventId)) {
      throw new Error(`Seed event leader references unknown event ${link.eventId}`)
    }

    if (!leaderIds.has(link.leaderId)) {
      throw new Error(`Seed event leader references unknown leader ${link.leaderId}`)
    }

    const compositeKey = `${link.eventId}:${link.leaderId}`

    if (seenLinks.has(compositeKey)) {
      throw new Error(`Seed event leader link ${compositeKey} is duplicated`)
    }

    seenLinks.add(compositeKey)
  })
}

export function parseSeedArtifact(parsed: unknown): DiscoverySeedArtifact {
  if (!isRecord(parsed)) {
    throw new Error('Seed artifact must be an object')
  }

  const seed: DiscoverySeedArtifact = {
    places: assertArray(parsed.places, 'places').map(parsePlace),
    leaders: assertArray(parsed.leaders, 'leaders').map(parseLeader),
    events: assertArray(parsed.events, 'events').map(parseEvent),
    eventLeaders: assertArray(parsed.eventLeaders, 'eventLeaders').map(parseEventLeader)
  }

  assertUniqueIds(seed.places, 'places')
  assertUniqueIds(seed.leaders, 'leaders')
  assertUniqueIds(seed.events, 'events')

  validateRelationships(seed)

  return seed
}

export async function loadSeedArtifact(): Promise<DiscoverySeedArtifact> {
  const currentDir = dirname(fileURLToPath(import.meta.url))
  const artifactPath = resolve(currentDir, '../../../generated/discovery-seed.json')
  const fileContents = await readFile(artifactPath, 'utf8')

  return parseSeedArtifact(JSON.parse(fileContents) as RawSeedArtifact)
}
