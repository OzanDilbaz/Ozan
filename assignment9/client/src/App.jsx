import { useEffect, useState } from 'react';
import {
  fetchBooks,
  fetchStats,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
} from './api/books.js';
import StatsPanel from './components/StatsPanel.jsx';
import BookFilters from './components/BookFilters.jsx';
import BookForm from './components/BookForm.jsx';
import BookList from './components/BookList.jsx';
import './App.css';

const DEFAULT_FILTERS = {
  q: '',
  genre: '',
  read: '',
  sort: '',
  order: 'asc',
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [booksError, setBooksError] = useState('');

  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState('');

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingBook, setEditingBook] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoadingBooks(true);
      setBooksError('');
      try {
        const data = await fetchBooks(filters, controller.signal);
        setBooks(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setBooksError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoadingBooks(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialStats() {
      setLoadingStats(true);
      setStatsError('');
      try {
        const data = await fetchStats(controller.signal);
        setStats(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setStatsError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoadingStats(false);
        }
      }
    }

    loadInitialStats();
    return () => controller.abort();
  }, []);

  async function refreshStats() {
    try {
      const data = await fetchStats();
      setStats(data);
      setStatsError('');
    } catch (err) {
      setStatsError(err.message);
    }
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setFormError('');
    setActionError('');

    try {
      if (editingBook) {
        const updated = await replaceBook(editingBook.id, payload);
        setBooks((prev) =>
          prev.map((b) => (b.id === updated.id ? updated : b))
        );
        setEditingBook(null);
      } else {
        const created = await createBook(payload);
        setBooks((prev) => [...prev, created]);
      }

      await refreshStats();
      return true;
    } catch (err) {
      setFormError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleRead(book) {
    setBusyId(book.id);
    setActionError('');

    const patch = book.read
      ? { read: false, rating: null }
      : { read: true };

    try {
      const updated = await updateBook(book.id, patch);
      setBooks((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      if (editingBook && editingBook.id === updated.id) {
        setEditingBook(updated);
      }
      await refreshStats();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleChangeRating(bookId, newRating) {
    setBusyId(bookId);
    setActionError('');

    try {
      const updated = await updateBook(bookId, { rating: newRating });
      setBooks((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b))
      );
      if (editingBook && editingBook.id === updated.id) {
        setEditingBook(updated);
      }
      await refreshStats();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(bookId) {
    setBusyId(bookId);
    setActionError('');

    try {
      await deleteBook(bookId);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      if (editingBook && editingBook.id === bookId) {
        setEditingBook(null);
      }
      await refreshStats();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="container">
      <header className="app-header">
        <h1>Reading List</h1>
      </header>

      <StatsPanel stats={stats} loading={loadingStats} error={statsError} />

      <BookForm
        editingBook={editingBook}
        onSubmit={handleFormSubmit}
        onCancelEdit={() => {
          setEditingBook(null);
          setFormError('');
        }}
        submitting={submitting}
        error={formError}
      />

      <BookFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {actionError && <div className="error-box">{actionError}</div>}

      <BookList
        books={books}
        loading={loadingBooks}
        error={booksError}
        busyId={busyId}
        onEdit={(book) => {
          setEditingBook(book);
          setFormError('');
        }}
        onToggleRead={handleToggleRead}
        onChangeRating={handleChangeRating}
        onDelete={handleDelete}
      />
    </div>
  );
}