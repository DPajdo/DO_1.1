import type { DiscoveryEventSummary } from '@/lib/types/discovery'

type EventCardProps = {
  event: DiscoveryEventSummary
  onDetailsClick: (eventId: string) => void
}

export default function EventCard({ event, onDetailsClick }: EventCardProps) {
  return (
    <article className="event-card" data-testid="event-card">
      <p className="event-type">{event.type}</p>
      <h4>{event.title}</h4>
      <p>{event.leaders.join(', ')}</p>
      <p>{event.dateLabel}</p>
      <p>{event.placeName}</p>
      <p>{event.venue}</p>
      <button
        type="button"
        aria-label={`Detalji: ${event.title}`}
        onClick={() => onDetailsClick(event.id)}
      >
        Detalji
      </button>
    </article>
  )
}
