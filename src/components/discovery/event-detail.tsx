import { useEffect, useState } from 'react'
import type { DiscoveryEventSummary } from '@/lib/types/discovery'
import { discoveryCopy } from '@/lib/discovery/copy'

type EventDetailProps = {
  event: DiscoveryEventSummary
  placeholderMessage: string
}

export default function EventDetail({ event, placeholderMessage }: EventDetailProps) {
  const [message, setMessage] = useState<string | null>(null)
  const [isImageOpen, setIsImageOpen] = useState(false)
  const startLabel = event.startTime ?? ''
  const endLabel = event.endTime ?? ''

  useEffect(() => {
    setMessage(null)
    setIsImageOpen(false)
  }, [event.id])

  useEffect(() => {
    if (!isImageOpen) {
      return
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsImageOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isImageOpen])

  const showPlaceholder = () => {
    setMessage(placeholderMessage)
  }

  return (
    <aside className="event-detail" aria-label={discoveryCopy.sections.eventDetail}>
      {event.imageUrl ? (
        <button
          type="button"
          className="event-detail-image-trigger"
          aria-label={`Otvori sliku događaja: ${event.title}`}
          onClick={() => setIsImageOpen(true)}
        >
          <img className="event-detail-thumbnail-image" src={event.imageUrl} alt={event.title} loading="lazy" />
        </button>
      ) : (
        <div className="event-detail-thumbnail" data-testid="event-detail-thumbnail" aria-hidden="true" />
      )}
      <p className="event-type">{event.type}</p>
      <h4 className="detail-title">{event.title}</h4>
      <p className="detail-meta">{event.leaders.join(', ')}</p>
      <p className="detail-meta">{event.dateLabel}</p>
      <p className="detail-meta">
        <span className="detail-meta-label">Početak:</span> {startLabel}
      </p>
      <p className="detail-meta">
        <span className="detail-meta-label">Kraj:</span> {endLabel}
      </p>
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

      {isImageOpen && event.imageUrl ? (
        <div className="event-image-modal" role="dialog" aria-modal="true" aria-label="Pregled slike događaja">
          <button
            type="button"
            className="event-image-modal-backdrop"
            aria-label="Zatvori pregled slike klikom na pozadinu"
            onClick={() => setIsImageOpen(false)}
          />
          <div className="event-image-modal-content">
            <button
              type="button"
              className="event-image-modal-close"
              aria-label="Zatvori pregled slike"
              onClick={() => setIsImageOpen(false)}
            >
              Zatvori
            </button>
            <img className="event-image-modal-image" src={event.imageUrl} alt={event.title} />
          </div>
        </div>
      ) : null}
    </aside>
  )
}
