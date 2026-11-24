export default function BookItem({
  book,
  busy,
  onEdit,
  onToggleRead,
  onChangeRating,
  onDelete,
}) {
  return (
    <li className="book-item">
      <div className="book-info">
        <div className="book-header">
          <h3>{book.title}</h3>
          <span className="tag">{book.genre}</span>
          <span className={`status-badge ${book.read ? 'read' : 'unread'}`}>
            {book.read ? 'Read' : 'Unread'}
          </span>
        </div>
        <p className="book-meta">
          {book.author} ({book.year})
        </p>
      </div>

      <div className="book-controls">
        <button
          type="button"
          disabled={busy}
          onClick={() => onToggleRead(book)}
        >
          {book.read ? 'Mark Unread' : 'Mark Read'}
        </button>

        <select
          aria-label={`Rating for ${book.title}`}
          value={book.rating === null ? '' : String(book.rating)}
          disabled={busy || !book.read}
          onChange={(e) => {
            const val = e.target.value === '' ? null : Number(e.target.value);
            onChangeRating(book.id, val);
          }}
        >
          <option value="">No rating</option>
          {[1, 2, 3, 4, 5].map((r) => (
            <option key={r} value={r}>
              {r} ★
            </option>
          ))}
        </select>

        <button type="button" disabled={busy} onClick={() => onEdit(book)}>
          Edit
        </button>

        <button
          type="button"
          className="danger-btn"
          disabled={busy}
          onClick={() => onDelete(book.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}