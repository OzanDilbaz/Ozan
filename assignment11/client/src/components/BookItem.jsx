export default function BookItem({ book, onEdit, onDelete, onStatusChange, onTagClick }) {
  const authorName = typeof book.author === "object" && book.author ? book.author.name : "Unknown Author";

  return (
    <article className="book-card">
      <div className="book-card-header">
        <div>
          <h3>{book.title}</h3>
          <p className="book-author">
            by <strong>{authorName}</strong>
            {book.year ? ` | ${book.year}` : ""}
            {book.pages ? ` | ${book.pages} pages` : ""}
          </p>
        </div>
        <span className={`badge badge-${book.status}`}>{book.status}</span>
      </div>

      {book.rating !== null && book.rating !== undefined && (
        <p className="book-rating">Rating: {book.rating} / 5</p>
      )}

      {book.notes && <p className="book-notes">{book.notes}</p>}

      {book.tags?.length > 0 && (
        <div className="tag-list">
          {book.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag-chip"
              onClick={() => onTagClick(tag)}
              title={`Filter by #${tag}`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="book-actions">
        <select
          aria-label={`Change status for ${book.title}`}
          value={book.status}
          onChange={(e) => onStatusChange(book, e.target.value)}
        >
          <option value="want-to-read">Want to Read</option>
          <option value="reading">Reading</option>
          <option value="finished">Finished</option>
        </select>

        <button type="button" className="btn-secondary btn-sm" onClick={() => onEdit(book)}>
          Edit
        </button>
        <button type="button" className="btn-danger btn-sm" onClick={() => onDelete(book.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}