export const discoveryCopy = {
  pageTitle: 'Duhovne obnove i hodočašća',
  heroTitle: 'Što ima za tebe, za tvoj duhovni rast',
  heroDescription:
    'Pronađi događaje koji te vode dublje u vjeru kroz vikend obnove, hodočašća i susrete u zajednici.',
  quickFilters: {
    weekend: 'Ovaj vikend',
    nearby: 'U blizini',
    search: 'Pretraži'
  },
  searchPanel: {
    categories: 'Kategorije',
    leaders: 'Duhovnici',
    places: 'Lokacija',
    allPlaces: 'Sve'
  },
  sections: {
    events: 'Duhovni događaji',
    eventDetail: 'Detalji događaja',
    totalEventsLabel: (total: number) => `${total} događaja`
  },
  eventCard: {
    detailsLabel: 'Detalji',
    detailsAriaLabel: (eventTitle: string) => `Detalji: ${eventTitle}`
  },
  pagination: {
    previous: 'Nazad',
    next: 'Vidi još',
    pageLabel: (page: number, pageCount: number) => `Stranica ${page} / ${pageCount}`
  },
  detail: {
    transport: 'Polasci i dolasci',
    notify: 'Obavijestite me'
  },
  status: {
    fetchError: 'Neuspješno učitavanje događaja. Pokušaj ponovno.',
    emptyEvents: 'Nema događaja za odabrane filtere.',
    ctaPlaceholder: 'Uskoro - radimo na projektu. Božiji blagoslov'
  }
} as const
