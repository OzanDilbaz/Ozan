import BookItem from './BookItem.jsx';

export default function BookList({
  books,
  loading,
  error,
  busyId,
  onEdit,
  onToggleRead,
  onChangeRating,
  onDelete,
}) {
  if (loading) {
    return <section className="panel">Loading books...</section>;
  }

  if (error) {
    return <section className="panel error-box">Failed to load books: {error}</section>;
  }

  if (books.length === 0) {
    return <section className="panel">No books found matching your filters.</section>;
  }

  return (
    <section className="panel">
      <h2>Books ({books.length})</h2>
      <ul className="book-list">
        {books.map((book) => (
          <BookItem
            key={book.id}
            book={book}
            busy={busyId === book.id}
            onEdit={onEdit}
            onToggleRead={onToggleRead}
            onChangeRating={onChangeRating}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  );
}