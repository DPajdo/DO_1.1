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
        <button type="button" onClick={onPrevious}>
          Nazad
        </button>
      ) : (
        <span className="pagination-spacer" aria-hidden="true" />
      )}
      <p>
        Stranica {page} / {safePageCount}
      </p>
      {canGoForward ? (
        <button type="button" onClick={onNext}>
          Vidi još
        </button>
      ) : (
        <span className="pagination-spacer" aria-hidden="true" />
      )}
    </div>
  )
}
