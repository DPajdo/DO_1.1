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
      </div>
      <div className="event-actions">
        <p className="event-location">
          <span>{event.placeName}</span>, <span>{event.venue}</span>
        </p>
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
