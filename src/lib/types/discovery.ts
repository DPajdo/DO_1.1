export const DISCOVERY_PAGE_SIZE = 9

export type DiscoveryFilters = {
  type: string | null
  leaders: string[]
  place: string
  weekend: boolean
  nearby: boolean
  page: number
}

export type DiscoveryPlaceOption = {
  slug: string
  name: string
}

export type DiscoveryLeaderOption = {
  id: string
  name: string
}

export type DiscoveryFilterOptions = {
  types: string[]
  leaders: DiscoveryLeaderOption[]
  places: DiscoveryPlaceOption[]
}

export type DiscoveryEventSummary = {
  id: string
  title: string
  type: string
  leaders: string[]
  dateLabel: string
  placeSlug: string
  placeName: string
  venue: string
  description: string
  startDate: string
  endDate: string
  startTime: string | null
  endTime: string | null
  imageUrl: string | null
}

export type DiscoveryPayload = {
  items: DiscoveryEventSummary[]
  page: number
  pageCount: number
  total: number
  filterOptions: DiscoveryFilterOptions
}

export type DiscoveryDatabasePlaceRow = {
  id: string
  name: string
  slug: string
}

export type DiscoveryDatabaseLeaderRow = {
  id: string
  name: string
}

export type DiscoveryDatabaseEventRow = {
  id: string
  title: string
  type: string
  place_id: string
  venue: string
  start_date: string
  end_date: string
  start_time?: string | null
  end_time?: string | null
  date_label: string
  description: string
  image_url?: string | null
}

export type DiscoveryDatabaseEventLeaderRow = {
  event_id: string
  leader_id: string
}

export type DiscoveryDatabaseSnapshot = {
  places: DiscoveryDatabasePlaceRow[]
  leaders: DiscoveryDatabaseLeaderRow[]
  events: DiscoveryDatabaseEventRow[]
  eventLeaders: DiscoveryDatabaseEventLeaderRow[]
}

export type DiscoveryRepository = {
  loadSnapshot: () => Promise<DiscoveryDatabaseSnapshot>
}
