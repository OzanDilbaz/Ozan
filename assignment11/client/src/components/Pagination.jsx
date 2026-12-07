export default function Pagination({ page, limit, totalCount, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn-secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} total books)
      </span>
      <button
        type="button"
        className="btn-secondary"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}