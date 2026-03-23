import { parseDiscoveryParams } from '@/lib/discovery/query-params'
import { fetchDiscoveryEvents } from '@/lib/discovery/queries'

export async function GET(request: Request) {
  const filters = parseDiscoveryParams(new URL(request.url).searchParams)
  const payload = await fetchDiscoveryEvents(filters)

  return Response.json(payload)
}
