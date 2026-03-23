import { fetchDiscoveryEvents } from '@/lib/discovery/queries'
import { seedTestDatabase } from '../fixtures/seed-test-database'

it('returns page payload filtered by weekend and place', async () => {
  await seedTestDatabase()

  const payload = await fetchDiscoveryEvents(
    {
      weekend: true,
      nearby: false,
      place: 'zagreb',
      leaders: [],
      type: null,
      page: 1
    },
    { now: new Date('2026-05-08T12:00:00Z') }
  )

  expect(payload.page).toBe(1)
  expect(payload.total).toBe(2)
  expect(payload.pageCount).toBe(1)
  expect(payload.items.map((item) => item.placeName)).toEqual(['Zagreb', 'Zagreb'])
  expect(payload.items.map((item) => item.dateLabel)).toEqual(['9. svibnja', '10. svibnja'])
})

it('supports weekend and nearby filters at the same time', async () => {
  await seedTestDatabase()

  const payload = await fetchDiscoveryEvents(
    {
      weekend: true,
      nearby: true,
      place: 'all',
      leaders: [],
      type: null,
      page: 1
    },
    { now: new Date('2026-05-08T12:00:00Z') }
  )

  expect(payload.total).toBe(2)
  expect(payload.items.every((item) => item.placeSlug === 'zagreb')).toBe(true)
})

it('returns only events from the actual current weekend range', async () => {
  await seedTestDatabase()

  const payload = await fetchDiscoveryEvents(
    {
      weekend: true,
      nearby: false,
      place: 'all',
      leaders: [],
      type: null,
      page: 1
    },
    { now: new Date('2026-03-23T12:00:00Z') }
  )

  expect(payload.total).toBe(3)
  expect(payload.items).toHaveLength(3)
  expect(payload.items.map((item) => item.dateLabel)).toEqual(['28. ožujka', '28. ožujka', '29. ožujka'])
})

it('includes configured nearby places instead of only Zagreb', async () => {
  await seedTestDatabase()

  const payload = await fetchDiscoveryEvents({
    weekend: false,
    nearby: true,
    place: 'all',
    leaders: [],
    type: null,
    page: 1
  })

  const placeSlugs = new Set(payload.items.map((item) => item.placeSlug))

  expect(placeSlugs.has('zagreb')).toBe(true)
  expect(placeSlugs.has('samobor')).toBe(true)
})

it('supports type and leader filters with detail-ready payload fields', async () => {
  const repository = await seedTestDatabase()
  const fraIvanMatic = repository.snapshot.leaders.find((leader) => leader.name === 'fra Ivan Matić')

  const payload = await fetchDiscoveryEvents({
    weekend: false,
    nearby: false,
    place: 'all',
    leaders: [fraIvanMatic?.id ?? ''],
    type: 'Seminar',
    page: 1
  })

  expect(payload.total).toBe(1)
  expect(payload.items[0]).toMatchObject({
    type: 'Seminar',
    title: 'Seminar o razlučivanju poziva',
    placeName: 'Zadar',
    venue: 'Nadbiskupijsko sjemenište'
  })
  expect(payload.items[0]?.leaders.length).toBeGreaterThan(0)
  expect(payload.items[0]?.description.length).toBeGreaterThan(0)
})

it('returns pagination and filter option datasets from database', async () => {
  await seedTestDatabase()

  const pageOnePayload = await fetchDiscoveryEvents({
    weekend: false,
    nearby: false,
    place: 'all',
    leaders: [],
    type: null,
    page: 1
  })

  const pageTwoPayload = await fetchDiscoveryEvents({
    weekend: false,
    nearby: false,
    place: 'all',
    leaders: [],
    type: null,
    page: 2
  })

  expect(pageOnePayload.items.length).toBe(9)
  expect(pageOnePayload.total).toBe(13)
  expect(pageOnePayload.pageCount).toBe(2)
  expect(pageTwoPayload.items.length).toBe(4)
  expect(pageOnePayload.filterOptions.types).toContain('Hodočašće')
  expect(pageOnePayload.filterOptions.leaders.length).toBeGreaterThan(0)
  expect(pageOnePayload.filterOptions.places).toContainEqual({ slug: 'zagreb', name: 'Zagreb' })
})

it('pushes active filters to database query params', async () => {
  const repository = await seedTestDatabase()
  const leader = repository.snapshot.leaders.find((item) => item.name === 'fra Ivan Matić')

  if (!leader) {
    throw new Error('Missing seeded leader fra Ivan Matić')
  }

  const fetchCalls: string[] = []
  const originalFetch = global.fetch
  const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url
    fetchCalls.push(url)
    return originalFetch(input, init)
  })

  try {
    await fetchDiscoveryEvents(
      {
        weekend: true,
        nearby: true,
        place: 'all',
        leaders: [leader.id],
        type: 'Seminar',
        page: 1
      },
      { now: new Date('2026-05-08T12:00:00Z') }
    )
  } finally {
    fetchSpy.mockRestore()
  }

  const eventLeadersCall = fetchCalls.find((url) =>
    url.includes('/rest/v1/event_leaders?select=event_id') && url.includes('leader_id=in.')
  )
  const eventsCall = fetchCalls.find(
    (url) =>
      url.includes('/rest/v1/events?') &&
      url.includes('select=id%2Ctitle%2Ctype%2Cplace_id%2Cvenue%2Cstart_date%2Cend_date%2Cdate_label%2Cdescription')
  )

  expect(eventLeadersCall).toBeDefined()
  expect(eventsCall).toBeDefined()
  expect(eventsCall).toContain('type=eq.Seminar')
  expect(eventsCall).toContain('start_date=lte.2026-05-10')
  expect(eventsCall).toContain('end_date=gte.2026-05-09')
  expect(eventsCall).toContain('id=in.')
})
