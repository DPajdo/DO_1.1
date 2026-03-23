import { loadSeedArtifact } from '@/lib/discovery/seed-artifact'
import { seedDiscoveryData } from '../../../scripts/seed-discovery-data'

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

it('writes places, leaders, events and event_leaders from generated artifact', async () => {
  const calls: Array<{ table: string; rows: Array<Record<string, unknown>> }> = []

  const result = await seedDiscoveryData({
    async upsertTable(table, rows) {
      calls.push({ table, rows })

      return rows.length
    }
  })

  expect(calls.map((call) => call.table)).toEqual(['places', 'leaders', 'events', 'event_leaders'])
  expect(calls[0]?.rows.length).toBeGreaterThan(0)
  expect(calls[1]?.rows.length).toBeGreaterThan(0)
  expect(calls[2]?.rows.length).toBeGreaterThan(0)
  expect(calls[3]?.rows.length).toBeGreaterThan(0)
  calls[0]?.rows.forEach((row) => {
    expect(row.id).toMatch(uuidPattern)
    expect(row.id).not.toBe('zagreb')
  })
  calls[1]?.rows.forEach((row) => {
    expect(row.id).toMatch(uuidPattern)
    expect(row.id).not.toBe('fra-ivan-matic')
  })
  calls[2]?.rows.forEach((row) => {
    expect(row.id).toMatch(uuidPattern)
    expect(row.place_id).toMatch(uuidPattern)
    expect(row.id).not.toBe('korizmena-duhovna-obnova-srca')
    expect(row.place_id).not.toBe('zagreb')
  })
  calls[3]?.rows.forEach((row) => {
    expect(row.event_id).toMatch(uuidPattern)
    expect(row.leader_id).toMatch(uuidPattern)
    expect(row.event_id).not.toBe('tribina-o-nadi-i-poslanju')
    expect(row.leader_id).not.toBe('fra-stjepan-brcina')
  })
  expect(result.insertedPlaces).toBe(calls[0]?.rows.length)
  expect(result.insertedLeaders).toBe(calls[1]?.rows.length)
  expect(result.insertedEvents).toBe(calls[2]?.rows.length)
  expect(result.insertedEventLeaders).toBe(calls[3]?.rows.length)
})

it('links at least one seeded event to two leaders after database write', async () => {
  const seed = await loadSeedArtifact()
  const writes = new Map<string, Array<Record<string, unknown>>>()

  expect(seed.places.length).toBeGreaterThan(0)
  expect(seed.events.length).toBeGreaterThan(0)
  expect(seed.eventLeaders.length).toBeGreaterThan(0)

  const result = await seedDiscoveryData({
    async upsertTable(table, rows) {
      writes.set(table, rows)

      return rows.length
    }
  })

  const eventLeaderRows = writes.get('event_leaders') ?? []
  const eventRows = writes.get('events') ?? []
  const multiLeaderLinks = eventLeaderRows.filter(
    (row) => row.event_id === eventRows.find((event) => event.title === 'Tribina o nadi i poslanju')?.id
  )
  const linkedLeaderIds = multiLeaderLinks.map((row) => row.leader_id).sort()
  const leaderRows = writes.get('leaders') ?? []
  const expectedLeaderIds = leaderRows
    .filter((leader) => ['fra Stjepan Brčina', 'vlč. Odilon Singbo'].includes(String(leader.name)))
    .map((leader) => leader.id)
    .sort()

  expect(result.multiLeaderEventCount).toBeGreaterThanOrEqual(1)
  expect(result.insertedPlaces).toBeGreaterThan(0)
  expect(result.insertedLeaders).toBeGreaterThan(0)
  expect(result.insertedEvents).toBeGreaterThan(0)
  expect(result.insertedEventLeaders).toBeGreaterThan(0)
  expect(multiLeaderLinks).toHaveLength(2)
  expect(linkedLeaderIds).toEqual(expectedLeaderIds)
})
