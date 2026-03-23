import { fetchDiscoveryEvents } from '@/lib/discovery/queries'
import { GET } from '@/app/api/events/route'

vi.mock('@/lib/discovery/queries', () => ({
  fetchDiscoveryEvents: vi.fn()
}))

const mockedFetchDiscoveryEvents = vi.mocked(fetchDiscoveryEvents)

it('returns json payload from /api/events and forwards parsed filters', async () => {
  const payload = {
    items: [
      {
        id: 'event-1',
        title: 'Korizmena duhovna obnova srca',
        type: 'Duhovna obnova',
        leaders: ['fra Ivan Matić'],
        dateLabel: '12-14. travnja',
        placeSlug: 'zagreb',
        placeName: 'Zagreb',
        venue: 'Dubrava',
        description: 'Opis dogadaja',
        startDate: '2026-04-12',
        endDate: '2026-04-14'
      }
    ],
    page: 1,
    pageCount: 3,
    total: 25,
    filterOptions: {
      types: ['Duhovna obnova'],
      leaders: [{ id: 'leader-1', name: 'fra Ivan Matić' }],
      places: [{ slug: 'zagreb', name: 'Zagreb' }]
    }
  }

  mockedFetchDiscoveryEvents.mockResolvedValue(payload)

  const response = await GET(
    new Request(
      'http://localhost/api/events?type=Seminar&leaders=leader-1,leader-2&place=zagreb&page=1&weekend=true&nearby=false'
    )
  )

  const json = await response.json()

  expect(mockedFetchDiscoveryEvents).toHaveBeenCalledWith({
    type: 'Seminar',
    leaders: ['leader-1', 'leader-2'],
    place: 'zagreb',
    weekend: true,
    nearby: false,
    page: 1
  })
  expect(response.headers.get('content-type')).toContain('application/json')
  expect(json).toEqual(payload)
})
