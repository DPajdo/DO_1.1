import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { loadSeedArtifact, parseSeedArtifact } from '@/lib/discovery/seed-artifact'

it('loads generated discovery seed with places, leaders, events, and event leaders', async () => {
  const seed = await loadSeedArtifact()

  expect(seed.places.length).toBeGreaterThan(0)
  expect(seed.events.length).toBeGreaterThan(0)
  expect(seed.leaders.length).toBeGreaterThan(0)
  expect(seed.eventLeaders.length).toBeGreaterThan(0)
})

it('contains at least one event linked to two leaders', async () => {
  const seed = await loadSeedArtifact()
  const counts = new Map<string, number>()

  seed.eventLeaders.forEach((link) => {
    counts.set(link.eventId, (counts.get(link.eventId) ?? 0) + 1)
  })

  expect([...counts.values()].some((count) => count >= 2)).toBe(true)
})

it('keeps event leader links in the join table instead of nesting them on events', async () => {
  const seed = await loadSeedArtifact()

  seed.events.forEach((event) => {
    expect(event).not.toHaveProperty('leaderIds')
    expect(event).not.toHaveProperty('leaders')
    expect(typeof event.placeId).toBe('string')
    expect(event.placeId.length).toBeGreaterThan(0)
  })
})

it('uses normalized dates and valid place references', async () => {
  const seed = await loadSeedArtifact()
  const placeIds = new Set(seed.places.map((place) => place.id))

  seed.events.forEach((event) => {
    expect(placeIds.has(event.placeId)).toBe(true)
    expect(event.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(event.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(event.dateLabel.length).toBeGreaterThan(0)
    expect(new Date(event.startDate).getTime()).toBeLessThanOrEqual(new Date(event.endDate).getTime())
  })
})

it('stores seed artifact events with place_id and normalized snake_case dates', () => {
  const testDir = dirname(fileURLToPath(import.meta.url))
  const artifactPath = resolve(testDir, '../../../generated/discovery-seed.json')
  const raw = JSON.parse(readFileSync(artifactPath, 'utf8')) as {
    events: Array<Record<string, unknown>>
  }

  raw.events.forEach((event) => {
    expect(event).toHaveProperty('place_id')
    expect(event).toHaveProperty('start_date')
    expect(event).toHaveProperty('end_date')
    expect(event).toHaveProperty('date_label')
  })
})

it('rejects impossible calendar dates instead of allowing rollover parsing', () => {
  expect(() =>
    parseSeedArtifact({
      places: [{ id: 'zagreb', name: 'Zagreb', slug: 'zagreb' }],
      leaders: [{ id: 'fra-ivan-matic', name: 'fra Ivan Matić' }],
      events: [
        {
          id: 'bad-date-event',
          title: 'Bad date event',
          type: 'Seminar',
          place_id: 'zagreb',
          venue: 'Dvorana',
          start_date: '2026-02-30',
          end_date: '2026-03-01',
          date_label: '30. veljače',
          description: 'Invalid calendar date should fail.'
        }
      ],
      eventLeaders: [{ event_id: 'bad-date-event', leader_id: 'fra-ivan-matic' }]
    })
  ).toThrow(/start_date/i)
})

it('rejects duplicate ids across core collections', () => {
  expect(() =>
    parseSeedArtifact({
      places: [
        { id: 'zagreb', name: 'Zagreb', slug: 'zagreb' },
        { id: 'zagreb', name: 'Zagreb 2', slug: 'zagreb-2' }
      ],
      leaders: [
        { id: 'fra-ivan-matic', name: 'fra Ivan Matić' },
        { id: 'fra-ivan-matic', name: 'fra Ivan Matić 2' }
      ],
      events: [
        {
          id: 'event-1',
          title: 'Event 1',
          type: 'Seminar',
          place_id: 'zagreb',
          venue: 'Dvorana',
          start_date: '2026-03-01',
          end_date: '2026-03-01',
          date_label: '1. ožujka',
          description: 'First event.'
        },
        {
          id: 'event-1',
          title: 'Event 2',
          type: 'Tribina',
          place_id: 'zagreb',
          venue: 'Dvorana 2',
          start_date: '2026-03-02',
          end_date: '2026-03-02',
          date_label: '2. ožujka',
          description: 'Second event.'
        }
      ],
      eventLeaders: [{ event_id: 'event-1', leader_id: 'fra-ivan-matic' }]
    })
  ).toThrow(/duplicate/i)
})
