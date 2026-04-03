import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode } from 'react'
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
        endDate: '2026-04-14',
        startTime: '16:00',
        endTime: null,
        imageUrl: null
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

function createMockPayloadMany(): DiscoveryPayload {
  const items = Array.from({ length: 9 }, (_, index) => ({
    id: `event-${index + 1}`,
    title: `Duhovni susret ${index + 1}`,
    type: index % 2 === 0 ? 'Seminar' : 'Duhovna obnova',
    leaders: [index % 2 === 0 ? 'fra Ivan Matic' : 'p. Ike Manduric'],
    dateLabel: `${10 + index}. travnja`,
    placeSlug: index % 2 === 0 ? 'zagreb' : 'medugorje',
    placeName: index % 2 === 0 ? 'Zagreb' : 'Medugorje',
    venue: index % 2 === 0 ? 'Dubrava' : 'Crkva Sv. Jakova',
    description: `Opis dogadaja ${index + 1}`,
    startDate: `2026-04-${String(10 + index).padStart(2, '0')}`,
    endDate: `2026-04-${String(10 + index).padStart(2, '0')}`,
    startTime: '17:00',
    endTime: null,
    imageUrl: null
  }))

  return {
    ...createMockPayload(),
    items,
    page: 1,
    pageCount: 2,
    total: 12
  }
}

async function renderClient(payload: DiscoveryPayload = createMockPayload()) {
  const { default: DiscoveryPageClient } = await import('@/components/discovery/discovery-page-client')

  return render(<DiscoveryPageClient initialData={payload} />)
}

function createResolvedResponse(payload: DiscoveryPayload): Promise<Response> {
  return Promise.resolve({
    ok: true,
    json: async () => payload
  } as Response)
}

function createDeferredResponse() {
  let resolve!: (value: Response) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<Response>((innerResolve, innerReject) => {
    resolve = innerResolve
    reject = innerReject
  })

  return {
    promise,
    resolve,
    reject
  }
}

afterEach(() => {
  vi.clearAllMocks()
  vi.resetModules()
})

it('renders product hero copy and keeps search panel closed by default', async () => {
  await renderClient()

  expect(screen.getByText('Što ima za tebe, za tvoj duhovni rast')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Ovaj vikend' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'U blizini' })).toBeInTheDocument()
  expect(screen.queryByText('Kategorije')).not.toBeInTheDocument()
})

it('toggles search panel from the Pretraži trigger', async () => {
  await renderClient()

  const searchButton = screen.getByRole('button', { name: 'Pretraži' })

  expect(searchButton).toHaveAttribute('data-selected', 'false')

  fireEvent.click(searchButton)
  expect(searchButton).toHaveAttribute('data-selected', 'true')
  expect(screen.getByText('Kategorije')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Prethodne lokacije' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Sljedeće lokacije' })).toBeInTheDocument()

  fireEvent.click(searchButton)
  expect(searchButton).toHaveAttribute('data-selected', 'false')
  expect(screen.queryByText('Kategorije')).not.toBeInTheDocument()
})

it('shows seeded events on first render and keeps homepage public', async () => {
  await renderClient()

  expect(screen.getAllByRole('button', { name: /Detalji:/i }).length).toBeGreaterThan(0)
  expect(screen.queryByText(/Prijava|Login/i)).not.toBeInTheDocument()
})

it('renders filter options from payload datasets when panel opens', async () => {
  await renderClient({
    ...createMockPayload(),
    filterOptions: {
      types: ['Seminar X'],
      leaders: [{ id: 'leader-9', name: 'fra Posebni Voditelj' }],
      places: [{ slug: 'osijek', name: 'Osijek Centar' }]
    }
  })

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  expect(screen.getByText('Seminar X')).toBeInTheDocument()
  expect(screen.getByText('fra Posebni Voditelj')).toBeInTheDocument()
  expect(screen.getByText('Osijek Centar')).toBeInTheDocument()
})

it('renders grid cards with summary fields and full page indicator', async () => {
  await renderClient(createMockPayloadMany())

  expect(screen.getByTestId('events-grid')).toBeInTheDocument()
  expect(screen.getAllByTestId('event-card')).toHaveLength(9)
  expect(screen.getByText('Duhovni susret 1')).toBeInTheDocument()
  expect(screen.getAllByText('fra Ivan Matic').length).toBeGreaterThan(0)
  expect(screen.getByText('10. travnja')).toBeInTheDocument()
  expect(screen.getAllByText('Zagreb').length).toBeGreaterThan(0)
  expect(screen.getByText('12 događaja')).toBeInTheDocument()
  expect(screen.getByText('Stranica 1 / 2')).toBeInTheDocument()
})

it('renders empty state when no results exist', async () => {
  await renderClient({
    ...createMockPayload(),
    items: [],
    total: 0,
    page: 1,
    pageCount: 1
  })

  expect(screen.getByText('Nema događaja za odabrane filtere.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Detalji:/i })).not.toBeInTheDocument()
})

it('does not imply extra pages when pagination limits are reached', async () => {
  await renderClient(createMockPayload())

  expect(screen.getByText('Stranica 1 / 1')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Nazad' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Vidi još' })).not.toBeInTheDocument()
})

it('opens detail in place and shows a visual placeholder thumbnail', async () => {
  await renderClient()

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  expect(screen.getByTestId('event-detail-thumbnail')).toBeInTheDocument()
})

it('renders type, title, leaders, date, place, venue and description in detail', async () => {
  const payload = createMockPayload()
  await renderClient(payload)

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  const scoped = within(detail)

  expect(scoped.getByText(payload.items[0].type)).toBeInTheDocument()
  expect(scoped.getByRole('heading', { name: payload.items[0].title })).toBeInTheDocument()
  expect(scoped.getByText(payload.items[0].leaders.join(', '))).toBeInTheDocument()
  expect(scoped.getByText(payload.items[0].dateLabel)).toBeInTheDocument()
  expect(scoped.getByText(payload.items[0].placeName)).toBeInTheDocument()
  expect(scoped.getByText(payload.items[0].venue)).toBeInTheDocument()
  expect(scoped.getByText(payload.items[0].description)).toBeInTheDocument()
  const pocetakRow = scoped.getByText((_, node) => node?.textContent?.trim() === 'Početak: 16:00')
  expect(pocetakRow).toBeInTheDocument()
  expect(scoped.queryByText(/Početak:.*2026/i)).not.toBeInTheDocument()
  expect(scoped.getByText(/Kraj:/i)).toBeInTheDocument()
})

it('renders event image in detail when imageUrl exists', async () => {
  const payload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        imageUrl: 'https://example.com/event-image.jpg'
      }
    ]
  } as unknown as DiscoveryPayload

  await renderClient(payload)

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  expect(within(detail).getByRole('button', { name: /otvori sliku/i })).toBeInTheDocument()
  expect(within(detail).getByRole('img', { name: /Korizmena duhovna obnova srca/i })).toBeInTheDocument()
  expect(within(detail).queryByTestId('event-detail-thumbnail')).not.toBeInTheDocument()
})

it('opens detail image modal on click and closes it via close action and Escape', async () => {
  const payload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        imageUrl: 'https://example.com/event-image.jpg'
      }
    ]
  } as DiscoveryPayload

  await renderClient(payload)

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  fireEvent.click(within(detail).getByRole('button', { name: /otvori sliku/i }))

  const dialog = screen.getByRole('dialog', { name: /pregled slike događaja/i })
  expect(within(dialog).getByRole('img', { name: /Korizmena duhovna obnova srca/i })).toBeInTheDocument()

  fireEvent.click(within(dialog).getByRole('button', { name: /^zatvori pregled slike$/i }))
  expect(screen.queryByRole('dialog', { name: /pregled slike događaja/i })).not.toBeInTheDocument()

  fireEvent.click(within(detail).getByRole('button', { name: /otvori sliku/i }))
  expect(screen.getByRole('dialog', { name: /pregled slike događaja/i })).toBeInTheDocument()

  fireEvent.keyDown(window, { key: 'Escape' })

  await waitFor(() => {
    expect(screen.queryByRole('dialog', { name: /pregled slike događaja/i })).not.toBeInTheDocument()
  })
})

it('shows Početak and empty Kraj when event has no end time', async () => {
  const payload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        startDate: '2026-04-06',
        endDate: '2026-04-06',
        startTime: '16:00',
        endTime: null
      }
    ]
  }

  await renderClient(payload)

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  const pocetakRow = within(detail).getByText((_, node) => node?.textContent?.trim() === 'Početak: 16:00')
  expect(pocetakRow).toBeInTheDocument()
  expect(within(detail).getByText(/Kraj:/i)).toBeInTheDocument()
  const krajRow = within(detail).getByText(/Kraj:/i).closest('p')
  expect(krajRow?.textContent?.trim()).toBe('Kraj:')
})

it('shows the same placeholder message for both CTA buttons without navigation', async () => {
  await renderClient()

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])

  fireEvent.click(screen.getByRole('button', { name: 'Polasci i dolasci' }))
  expect(screen.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Obavijestite me' }))
  expect(screen.getByText('Uskoro - radimo na projektu. Božiji blagoslov')).toBeVisible()
})

it('opens detail for the selected card when multiple cards are shown', async () => {
  const payload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        id: 'event-first',
        title: 'Prvi odabrani dogadaj',
        description: 'Opis prvog dogadaja'
      },
      {
        ...createMockPayload().items[0],
        id: 'event-second',
        title: 'Drugi odabrani dogadaj',
        description: 'Opis drugog dogadaja'
      }
    ],
    total: 2,
    pageCount: 1
  }

  await renderClient(payload)

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[1])

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  const scoped = within(detail)

  expect(scoped.getByRole('heading', { name: 'Drugi odabrani dogadaj' })).toBeInTheDocument()
  expect(scoped.getByText('Opis drugog dogadaja')).toBeInTheDocument()
})

it('on mobile scrolls to detail panel each time user opens details', async () => {
  const originalMatchMedia = window.matchMedia
  const scrollSpy = vi.fn()
  const originalScrollIntoView = HTMLElement.prototype.scrollIntoView

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 1100px)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn()
    }))
  })
  HTMLElement.prototype.scrollIntoView = scrollSpy

  await renderClient(createMockPayloadMany())

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])
  await waitFor(() => {
    expect(scrollSpy).toHaveBeenCalledTimes(1)
  })

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[1])
  await waitFor(() => {
    expect(scrollSpy).toHaveBeenCalledTimes(2)
  })

  HTMLElement.prototype.scrollIntoView = originalScrollIntoView
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: originalMatchMedia
  })
})

it('keeps selected event detail visible when paginating to another page', async () => {
  const pageTwoPayload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        id: 'event-third',
        title: 'Treći događaj na drugoj stranici',
        description: 'Opis trećeg događaja'
      }
    ],
    page: 2,
    pageCount: 2,
    total: 10
  }

  vi.spyOn(globalThis, 'fetch').mockImplementation(() => createResolvedResponse(pageTwoPayload))

  await renderClient({ ...createMockPayloadMany(), pageCount: 2, total: 10 })

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])
  fireEvent.click(screen.getByRole('button', { name: 'Vidi još' }))

  await waitFor(() => {
    expect(screen.getByText('Stranica 2 / 2')).toBeInTheDocument()
  })

  const detail = screen.getByRole('complementary', { name: 'Detalji događaja' })
  expect(within(detail).getByRole('heading', { name: 'Duhovni susret 1' })).toBeInTheDocument()
})

it('closes opened detail when weekend or nearby quick filters are clicked', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient(createMockPayloadMany())

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Ovaj vikend' }))
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[1])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'U blizini' }))
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()
})

it('closes opened detail when search chip is toggled', async () => {
  await renderClient(createMockPayloadMany())

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  expect(screen.getByText('Kategorije')).toBeInTheDocument()
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()
})

it('closes opened detail when category, leader, or place filters are clicked', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({
    ...createMockPayloadMany(),
    filterOptions: {
      types: ['Seminar', 'Duhovna obnova'],
      leaders: [
        { id: 'leader-1', name: 'fra Ivan Matic' },
        { id: 'leader-2', name: 'p. Ike Manduric' }
      ],
      places: [
        { slug: 'zagreb', name: 'Zagreb' },
        { slug: 'split', name: 'Split' }
      ]
    }
  })

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[0])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Seminar' }))
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[1])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'fra Ivan Matic' }))
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()

  fireEvent.click(screen.getAllByRole('button', { name: /Detalji:/i })[2])
  expect(screen.getByRole('complementary', { name: 'Detalji događaja' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Split' }))
  expect(screen.queryByRole('complementary', { name: 'Detalji događaja' })).not.toBeInTheDocument()
})

it('does not trigger duplicate fetches for one filter change in strict mode', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => new Promise(() => {}) as Promise<Response>)
  const { default: DiscoveryPageClient } = await import('@/components/discovery/discovery-page-client')

  render(
    <StrictMode>
      <DiscoveryPageClient initialData={createMockPayload()} />
    </StrictMode>
  )

  fireEvent.click(screen.getByRole('button', { name: 'Ovaj vikend' }))

  expect(fetchSpy).toHaveBeenCalledTimes(1)
})

it('calls loadInitialDiscoveryPayload and forwards initialData to the client shell', async () => {
  const payload = createMockPayload()
  const loadInitialDiscoveryPayload = vi.fn().mockResolvedValue(payload)
  const clientSpy = vi.fn(() => <div data-testid="discovery-client" />)

  vi.doMock('@/lib/discovery/load-initial-payload', () => ({
    loadInitialDiscoveryPayload
  }))

  vi.doMock('@/components/discovery/discovery-page-client', () => ({
    default: (props: { initialData: DiscoveryPayload }) => clientSpy(props)
  }))

  const { default: Page } = await import('@/app/page')

  render(await Page())

  vi.doUnmock('@/lib/discovery/load-initial-payload')
  vi.doUnmock('@/components/discovery/discovery-page-client')

  expect(loadInitialDiscoveryPayload).toHaveBeenCalledTimes(1)
  expect(clientSpy).toHaveBeenCalledTimes(1)
  expect(clientSpy.mock.calls[0][0]).toEqual({ initialData: payload })
})

it('allows only one active category at a time and clears on repeated click', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({
    ...createMockPayload(),
    filterOptions: {
      types: ['Seminar', 'Hodočasce'],
      leaders: [{ id: 'leader-1', name: 'fra Ivan Matic' }],
      places: [{ slug: 'zagreb', name: 'Zagreb' }]
    }
  })

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  const seminarButton = screen.getByRole('button', { name: 'Seminar' })
  const hodoButton = screen.getByRole('button', { name: 'Hodočasce' })

  fireEvent.click(seminarButton)
  expect(seminarButton).toHaveAttribute('data-selected', 'true')

  fireEvent.click(hodoButton)
  expect(seminarButton).toHaveAttribute('data-selected', 'false')
  expect(hodoButton).toHaveAttribute('data-selected', 'true')

  fireEvent.click(hodoButton)
  expect(hodoButton).toHaveAttribute('data-selected', 'false')
})

it('allows multiple leaders and removes leader on repeated click', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({
    ...createMockPayload(),
    filterOptions: {
      types: ['Seminar'],
      leaders: [
        { id: 'leader-1', name: 'fra Ivan Matic' },
        { id: 'leader-2', name: 'p. Ike Manduric' }
      ],
      places: [{ slug: 'zagreb', name: 'Zagreb' }]
    }
  })

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  const firstLeader = screen.getByRole('button', { name: 'fra Ivan Matic' })
  const secondLeader = screen.getByRole('button', { name: 'p. Ike Manduric' })

  fireEvent.click(firstLeader)
  fireEvent.click(secondLeader)

  expect(firstLeader).toHaveAttribute('data-selected', 'true')
  expect(secondLeader).toHaveAttribute('data-selected', 'true')

  fireEvent.click(firstLeader)
  expect(firstLeader).toHaveAttribute('data-selected', 'false')
  expect(secondLeader).toHaveAttribute('data-selected', 'true')
})

it('supports single-select place and selecting Sve clears place filter', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({
    ...createMockPayload(),
    filterOptions: {
      types: ['Seminar'],
      leaders: [{ id: 'leader-1', name: 'fra Ivan Matic' }],
      places: [
        { slug: 'zagreb', name: 'Zagreb' },
        { slug: 'split', name: 'Split' }
      ]
    }
  })

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))

  const sveButton = screen.getByRole('button', { name: 'Sve' })
  const zagrebButton = screen.getByRole('button', { name: 'Zagreb' })
  const splitButton = screen.getByRole('button', { name: 'Split' })

  fireEvent.click(zagrebButton)
  expect(zagrebButton).toHaveAttribute('data-selected', 'true')
  expect(splitButton).toHaveAttribute('data-selected', 'false')
  expect(sveButton).toHaveAttribute('data-selected', 'false')

  fireEvent.click(splitButton)
  expect(zagrebButton).toHaveAttribute('data-selected', 'false')
  expect(splitButton).toHaveAttribute('data-selected', 'true')

  fireEvent.click(sveButton)
  expect(sveButton).toHaveAttribute('data-selected', 'true')
  expect(splitButton).toHaveAttribute('data-selected', 'false')
})

it('calls /api/events with query params when quick filters and pagination change', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({ ...createMockPayload(), pageCount: 3 })

  fireEvent.click(screen.getByRole('button', { name: 'Ovaj vikend' }))
  expect(fetchSpy).toHaveBeenCalled()
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('/api/events?')
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('weekend=true')

  fireEvent.click(screen.getByRole('button', { name: 'U blizini' }))
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('nearby=true')

  fireEvent.click(screen.getByRole('button', { name: 'Vidi još' }))
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('page=2')
})

it('resets pagination to page 1 and refetches after filter changes', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient({ ...createMockPayload(), pageCount: 3 })

  fireEvent.click(screen.getByRole('button', { name: 'Vidi još' }))
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('page=2')

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))
  fireEvent.click(screen.getByRole('button', { name: 'Seminar' }))

  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('type=Seminar')
  expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('page=1')
  expect(screen.getByText(/Stranica 1 \/ /i)).toBeInTheDocument()
})

it('applies successful api responses to rendered results', async () => {
  const seminarPayload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        id: 'event-2',
        title: 'Seminar novog saveza',
        type: 'Seminar'
      }
    ]
  }

  vi.spyOn(globalThis, 'fetch').mockImplementation(() => createResolvedResponse(seminarPayload))

  await renderClient()

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))
  fireEvent.click(screen.getByRole('button', { name: 'Seminar' }))

  await waitFor(() => {
    expect(screen.getByText('Seminar novog saveza')).toBeInTheDocument()
  })
})

it('ignores stale out-of-order responses and keeps latest result set', async () => {
  const firstRequest = createDeferredResponse()
  const secondRequest = createDeferredResponse()

  const stalePayload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        id: 'event-stale',
        title: 'Zastarjeli rezultat'
      }
    ]
  }

  const latestPayload: DiscoveryPayload = {
    ...createMockPayload(),
    items: [
      {
        ...createMockPayload().items[0],
        id: 'event-latest',
        title: 'Najnoviji rezultat'
      }
    ]
  }

  vi.spyOn(globalThis, 'fetch')
    .mockImplementationOnce(() => firstRequest.promise)
    .mockImplementationOnce(() => secondRequest.promise)

  await renderClient()

  fireEvent.click(screen.getByRole('button', { name: 'Ovaj vikend' }))
  fireEvent.click(screen.getByRole('button', { name: 'U blizini' }))

  secondRequest.resolve({ ok: true, json: async () => latestPayload } as Response)

  await waitFor(() => {
    expect(screen.getByText('Najnoviji rezultat')).toBeInTheDocument()
  })

  firstRequest.resolve({ ok: true, json: async () => stalePayload } as Response)

  await waitFor(() => {
    expect(screen.queryByText('Zastarjeli rezultat')).not.toBeInTheDocument()
    expect(screen.getByText('Najnoviji rezultat')).toBeInTheDocument()
  })
})

it('rolls back optimistic controls and shows an error on fetch failure', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network-down'))

  await renderClient()

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))
  const seminarButton = screen.getByRole('button', { name: 'Seminar' })

  fireEvent.click(seminarButton)

  await waitFor(() => {
    expect(screen.getByText('Neuspješno učitavanje događaja. Pokušaj ponovno.')).toBeInTheDocument()
  })

  expect(seminarButton).toHaveAttribute('data-selected', 'false')
  expect(screen.getByText('Korizmena duhovna obnova srca')).toBeInTheDocument()
  expect(screen.getByText(/Stranica 1 \/ 1/i)).toBeInTheDocument()
})

it('uses rolled-back filters for immediate interaction right after fetch failure', async () => {
  const fetchSpy = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new Error('network-down'))
    .mockImplementation(() => new Promise(() => {}) as Promise<Response>)

  await renderClient()

  fireEvent.click(screen.getByRole('button', { name: 'Pretraži' }))
  fireEvent.click(screen.getByRole('button', { name: 'Seminar' }))

  await act(async () => {
    await Promise.resolve()
  })

  fireEvent.click(screen.getByRole('button', { name: 'Ovaj vikend' }))

  await waitFor(() => {
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  const secondRequestUrl = String(fetchSpy.mock.calls[1][0])
  expect(secondRequestUrl).toContain('weekend=true')
  expect(secondRequestUrl).not.toContain('type=Seminar')
})
