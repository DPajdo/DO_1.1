import { loadInitialDiscoveryPayload } from '@/lib/discovery/load-initial-payload'
import { DISCOVERY_PAGE_SIZE, type DiscoveryDatabaseSnapshot } from '@/lib/types/discovery'
import { seedTestDatabase, updateEventTitle } from '../fixtures/seed-test-database'

it('loads first homepage payload from seeded database records', async () => {
  const seeded = await seedTestDatabase()

  const payload = await loadInitialDiscoveryPayload({ repository: seeded })

  expect(payload.items.length).toBeGreaterThan(0)
  expect(payload.items.length).toBeLessThanOrEqual(DISCOVERY_PAGE_SIZE)
  expect(payload.page).toBe(1)
  expect(payload.pageCount).toBe(Math.ceil(seeded.snapshot.events.length / DISCOVERY_PAGE_SIZE))
  expect(payload.total).toBe(seeded.snapshot.events.length)
  expect(payload.filterOptions.types.length).toBeGreaterThan(0)
  expect(payload.filterOptions.leaders.length).toBeGreaterThan(0)
  expect(payload.filterOptions.places.length).toBeGreaterThan(0)
})

it('returns detail-ready event fields and filter datasets', async () => {
  const seeded = await seedTestDatabase()
  const fraIvanMatic = seeded.snapshot.leaders.find((leader) => leader.name === 'fra Ivan Matić')

  const payload = await loadInitialDiscoveryPayload({ repository: seeded })
  const targetEvent = payload.items.find((item) => item.title === 'Korizmena duhovna obnova srca')

  expect(targetEvent).toMatchObject({
    title: 'Korizmena duhovna obnova srca',
    type: 'Duhovna obnova',
    placeName: 'Zagreb',
    venue: 'Dubrava',
    dateLabel: '12–14. travnja'
  })
  expect(targetEvent?.leaders.length).toBeGreaterThan(0)
  expect(payload.filterOptions.types).toContain('Duhovna obnova')
  expect(payload.filterOptions.leaders).toContainEqual({
    id: fraIvanMatic?.id,
    name: 'fra Ivan Matić'
  })
  expect(payload.filterOptions.places).toContainEqual({ slug: 'zagreb', name: 'Zagreb' })
})

it('reseeds fixture state through the real seed flow on every run', async () => {
  const firstRepository = await seedTestDatabase()
  const targetEvent = firstRepository.snapshot.events[0]

  expect(targetEvent).toBeDefined()

  await updateEventTitle(targetEvent!.id, 'Corrupted by integration test')
  const mutatedSnapshot = await firstRepository.loadSnapshot()
  const mutatedEvent = mutatedSnapshot.events.find((event) => event.id === targetEvent!.id)

  expect(mutatedEvent?.title).toBe('Corrupted by integration test')

  const secondRepository = await seedTestDatabase()
  const secondSnapshot = await secondRepository.loadSnapshot()
  const reseededEvent = secondSnapshot.events.find((event) => event.id === targetEvent!.id)

  expect(reseededEvent?.title).toBe(targetEvent!.title)
})

it('throws when an event references a missing leader row', async () => {
  const snapshot: DiscoveryDatabaseSnapshot = {
    places: [{ id: 'place-1', name: 'Split', slug: 'split' }],
    leaders: [],
    events: [
      {
        id: 'event-1',
        title: 'Vikend duhovna obnova',
        type: 'Duhovna obnova',
        place_id: 'place-1',
        venue: 'Centar',
        start_date: '2026-03-01',
        end_date: '2026-03-02',
        date_label: '1.-2. ozujka',
        description: 'Opis dogadaja'
      }
    ],
    eventLeaders: [{ event_id: 'event-1', leader_id: 'leader-missing' }]
  }

  await expect(
    loadInitialDiscoveryPayload({
      repository: {
        loadSnapshot: async () => snapshot
      }
    })
  ).rejects.toThrow('Missing leader row for event event-1 and leader leader-missing')
})

it('returns pageCount=0 when there are no events', async () => {
  const emptySnapshot: DiscoveryDatabaseSnapshot = {
    places: [],
    leaders: [],
    events: [],
    eventLeaders: []
  }

  const payload = await loadInitialDiscoveryPayload({
    repository: {
      loadSnapshot: async () => emptySnapshot
    }
  })

  expect(payload.total).toBe(0)
  expect(payload.pageCount).toBe(0)
  expect(payload.items).toEqual([])
})
