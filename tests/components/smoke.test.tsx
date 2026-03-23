import { render, screen, within } from '@testing-library/react'
import type { DiscoveryPayload } from '@/lib/types/discovery'

function createMockPayload(): DiscoveryPayload {
  return {
    items: [
      {
        id: 'event-1',
        title: 'Korizmena duhovna obnova srca',
        type: 'Duhovna obnova',
        leaders: ['fra Ivan Matic'],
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
    pageCount: 1,
    total: 1,
    filterOptions: {
      types: ['Duhovna obnova', 'Seminar'],
      leaders: [{ id: 'leader-1', name: 'fra Ivan Matic' }],
      places: [{ slug: 'zagreb', name: 'Zagreb' }]
    }
  }
}

afterEach(() => {
  vi.clearAllMocks()
  vi.resetModules()
  vi.doUnmock('@/lib/discovery/load-initial-payload')
})

it('renders the main landmark labelled by the primary page heading', async () => {
  const loadInitialDiscoveryPayload = vi.fn().mockResolvedValue(createMockPayload())

  vi.doMock('@/lib/discovery/load-initial-payload', () => ({
    loadInitialDiscoveryPayload
  }))

  const { default: Page } = await import('@/app/page')

  render(await Page())

  expect(loadInitialDiscoveryPayload).toHaveBeenCalledTimes(1)

  const main = screen.getByRole('main', {
    name: /Duhovne obnove i hodočašća/i
  })

  expect(
    within(main).getByRole('heading', {
      level: 1,
      name: /Duhovne obnove i hodočašća/i
    })
  ).toBeInTheDocument()
})
