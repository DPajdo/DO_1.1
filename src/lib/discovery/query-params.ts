import type { DiscoveryFilters } from '@/lib/types/discovery'

function parseBooleanFlag(value: string | null) {
  return value === 'true'
}

function parseLeaderIds(value: string | null) {
  if (!value) {
    return []
  }

  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))]
}

function parsePage(value: string | null) {
  const page = Number.parseInt(value ?? '', 10)

  return Number.isInteger(page) && page > 0 ? page : 1
}

export function parseDiscoveryParams(params: URLSearchParams): DiscoveryFilters {
  const type = params.get('type')?.trim() ?? ''
  const place = params.get('place')?.trim() ?? ''

  return {
    type: type.length > 0 ? type : null,
    leaders: parseLeaderIds(params.get('leaders')),
    place: place.length > 0 ? place : 'all',
    weekend: parseBooleanFlag(params.get('weekend')),
    nearby: parseBooleanFlag(params.get('nearby')),
    page: parsePage(params.get('page'))
  }
}
