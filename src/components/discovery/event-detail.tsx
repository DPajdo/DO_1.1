import { useEffect, useState } from 'react'
import type { DiscoveryEventSummary } from '@/lib/types/discovery'
import { discoveryCopy } from '@/lib/discovery/copy'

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
    <aside className="event-detail" aria-label={discoveryCopy.sections.eventDetail}>
      <div className="event-detail-thumbnail" data-testid="event-detail-thumbnail" aria-hidden="true" />
      <p className="event-type">{event.type}</p>
      <h4 className="detail-title">{event.title}</h4>
      <p className="detail-meta">{event.leaders.join(', ')}</p>
      <p className="detail-meta">{event.dateLabel}</p>
      <p className="detail-meta">{event.placeName}</p>
      <p className="detail-meta">{event.venue}</p>
      <p className="detail-description">{event.description}</p>

      <div className="event-detail-actions">
        <button type="button" className="btn btn-secondary" onClick={showPlaceholder}>
          {discoveryCopy.detail.transport}
        </button>
        <button type="button" className="btn btn-secondary" onClick={showPlaceholder}>
          {discoveryCopy.detail.notify}
        </button>
      </div>

      {message ? <p role="status">{message}</p> : null}
    </aside>
  )
}
