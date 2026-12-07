import { useEffect, useState, useCallback } from 'react';
import {
  fetchBooks,
  fetchStats,
  createBook,
  updateBook,
  deleteBook,
} from '../api/books.js';
import { fetchAuthors } from '../api/authors.js';
import { Navbar } from '../components/Navbar.jsx';
import { BookForm } from '../components/BookForm.jsx';

export function BooksPage() {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async (filterStatus) => {
    setLoading(true);
    setError('');
    try {
      const [booksData, authorsData, statsData] = await Promise.all([
        fetchBooks(filterStatus ? { status: filterStatus } : {}),
        fetchAuthors(),
        fetchStats(),
      ]);
      setBooks(booksData);
      setAuthors(authorsData);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(statusFilter);
  }, [loadData, statusFilter]);

  async function refreshStats() {
    try {
      const statsData = await fetchStats();
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveBook(payload) {
    setSubmitting(true);
    setError('');
    try {
      if (editingBook) {
        const updated = await updateBook(editingBook.id, payload);
        setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setEditingBook(null);
      } else {
        const created = await createBook(payload);
        if (!statusFilter || created.status === statusFilter) {
          setBooks((prev) => [created, ...prev]);
        }
      }
      await refreshStats();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteBook(id) {
    setError('');
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      if (editingBook?.id === id) {
        setEditingBook(null);
      }
      await refreshStats();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>My Reading List</h1>

        {error && <div className="error-box">{error}</div>}

        {stats && (
          <section className="card stats-row">
            <div>
              <strong>Total:</strong> {stats.totalBooks}
            </div>
            <div>
              <strong>Want to read:</strong> {stats.byStatus['want-to-read']}
            </div>
            <div>
              <strong>Reading:</strong> {stats.byStatus.reading}
            </div>
            <div>
              <strong>Finished:</strong> {stats.byStatus.finished}
            </div>
            <div>
              <strong>Average rating:</strong> {stats.averageRating ?? 'N/A'}
            </div>
          </section>
        )}

        <BookForm
          authors={authors}
          editingBook={editingBook}
          onSubmit={handleSaveBook}
          onCancel={() => setEditingBook(null)}
          submitting={submitting}
        />

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>Books</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="want-to-read">Want to read</option>
              <option value="reading">Reading</option>
              <option value="finished">Finished</option>
            </select>
          </div>

          {loading ? (
            <p>Loading books...</p>
          ) : books.length === 0 ? (
            <p>No books in your reading list yet.</p>
          ) : (
            <ul className="item-list">
              {books.map((book) => (
                <li key={book.id} className="card" style={{ marginBottom: 0 }}>
                  <strong>{book.title}</strong> by {book.author?.name || 'Unknown Author'}
                  <div>
                    Genre: {book.genre} | Status: {book.status}
                    {book.rating !== null ? ` | Rating: ${book.rating}/5` : ''}
                  </div>
                  {book.tags?.length > 0 && <div>Tags: {book.tags.join(', ')}</div>}
                  {book.notes && <div>Notes: {book.notes}</div>}
                  <div className="row-actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setEditingBook(book)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => handleDeleteBook(book.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}