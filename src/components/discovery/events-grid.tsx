import type { DiscoveryEventSummary } from '@/lib/types/discovery'
import EventCard from '@/components/discovery/event-card'
import { discoveryCopy } from '@/lib/discovery/copy'

type EventsGridProps = {
  items: DiscoveryEventSummary[]
  onDetailsClick: (eventId: string) => void
}

export default function EventsGrid({ items, onDetailsClick }: EventsGridProps) {
  if (items.length === 0) {
    return (
      <div className="events-empty-state" data-testid="events-grid" role="status">
        {discoveryCopy.status.emptyEvents}
      </div>
    )
  }

  return (
    <div className="events-grid" data-testid="events-grid">
      {items.map((event) => (
        <EventCard key={event.id} event={event} onDetailsClick={onDetailsClick} />
      ))}
    </div>
  )
}
