import DiscoveryPageClient from '@/components/discovery/discovery-page-client'
import { loadInitialDiscoveryPayload } from '@/lib/discovery/load-initial-payload'

export default async function Page() {
  const initialData = await loadInitialDiscoveryPayload()

  return <DiscoveryPageClient initialData={initialData} />
}
