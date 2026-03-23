import type { DiscoveryEventSummary } from '@/lib/types/discovery'
import { discoveryCopy } from '@/lib/discovery/copy'

type EventCardProps = {
  event: DiscoveryEventSummary
  onDetailsClick: (eventId: string) => void
}

export default function EventCard({ event, onDetailsClick }: EventCardProps) {
  return (
    <article className="event-card" data-testid="event-card">
      <p className="event-type">{event.type}</p>
      <h4 className="event-title">{event.title}</h4>
      <div className="event-meta">
        <p>{event.leaders.join(', ')}</p>
        <p>{event.dateLabel}</p>
        <p>{event.placeName}</p>
        <p>{event.venue}</p>
      </div>
      <div className="event-actions">
        <button
          type="button"
          className="btn btn-primary"
          aria-label={discoveryCopy.eventCard.detailsAriaLabel(event.title)}
          onClick={() => onDetailsClick(event.id)}
        >
          {discoveryCopy.eventCard.detailsLabel}
        </button>
      </div>
    </article>
  )
}
