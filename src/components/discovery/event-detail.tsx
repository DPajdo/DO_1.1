import { useEffect, useState } from 'react'
import type { DiscoveryEventSummary } from '@/lib/types/discovery'

type EventDetailProps = {
  event: DiscoveryEventSummary
  placeholderMessage: string
}

export default function EventDetail({ event, placeholderMessage }: EventDetailProps) {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    setMessage(null)
  }, [event.id])

  const showPlaceholder = () => {
    setMessage(placeholderMessage)
  }

  return (
    <aside className="event-detail" aria-label="Detalji događaja">
      <div className="event-detail-thumbnail" data-testid="event-detail-thumbnail" aria-hidden="true" />
      <p className="event-type">{event.type}</p>
      <h4>{event.title}</h4>
      <p>{event.leaders.join(', ')}</p>
      <p>{event.dateLabel}</p>
      <p>{event.placeName}</p>
      <p>{event.venue}</p>
      <p>{event.description}</p>

      <div className="event-detail-actions">
        <button type="button" onClick={showPlaceholder}>
          Polasci i dolasci
        </button>
        <button type="button" onClick={showPlaceholder}>
          Obavijestite me
        </button>
      </div>

      {message ? <p role="status">{message}</p> : null}
    </aside>
  )
}
