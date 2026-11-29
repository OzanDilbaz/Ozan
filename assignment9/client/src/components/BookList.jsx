import BookItem from "./BookItem.jsx";

export default function BookList({ books, loading, onEdit, onDelete, onStatusChange, onTagClick }) {
  if (loading) {
    return <p className="status-text">Loading books...</p>;
  }

  if (books.length === 0) {
    return <p className="status-text">No books match your current filters.</p>;
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookItem
          key={book.id}
          book={book}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onTagClick={onTagClick}
        />
      ))}
    </div>
  );
}