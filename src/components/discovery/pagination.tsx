import { discoveryCopy } from '@/lib/discovery/copy'

type PaginationProps = {
  page: number
  pageCount: number
  onPrevious: () => void
  onNext: () => void
}

export default function Pagination({ page, pageCount, onPrevious, onNext }: PaginationProps) {
  const safePageCount = Math.max(pageCount, 1)
  const canGoBack = page > 1
  const canGoForward = page < safePageCount

  return (
    <div className="pagination-row" aria-label="Paginacija">
      {canGoBack ? (
        <button type="button" className="btn btn-link" onClick={onPrevious}>
          {discoveryCopy.pagination.previous}
        </button>
      ) : (
        <span className="pagination-spacer" aria-hidden="true" />
      )}
      <p>{discoveryCopy.pagination.pageLabel(page, safePageCount)}</p>
      {canGoForward ? (
        <button type="button" className="btn btn-link" onClick={onNext}>
          {discoveryCopy.pagination.next}
        </button>
      ) : (
        <span className="pagination-spacer" aria-hidden="true" />
      )}
    </div>
  )
}
