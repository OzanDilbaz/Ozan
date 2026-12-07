import { useCallback, useEffect, useState } from "react";
import { getAuthors, createAuthor, deleteAuthor } from "./api/authors.js";
import { getBooks, getBookStats, createBook, updateBook, patchBook, deleteBook } from "./api/books.js";
import AuthorsPanel from "./components/AuthorsPanel.jsx";
import BookFilters from "./components/BookFilters.jsx";
import BookForm from "./components/BookForm.jsx";
import BookList from "./components/BookList.jsx";
import Pagination from "./components/Pagination.jsx";
import StatsPanel from "./components/StatsPanel.jsx";
import "./App.css";

const DEFAULT_FILTERS = {
  q: "",
  status: "",
  author: "",
  tag: "",
  sort: "-createdAt",
  page: 1,
  limit: 6
};

export default function App() {
  const [authors, setAuthors] = useState([]);
  const [books, setBooks] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState(null);

  const loadMetadata = useCallback(async (signal) => {
    const [authorsData, statsData] = await Promise.all([
      getAuthors(signal),
      getBookStats(signal)
    ]);
    setAuthors(authorsData);
    setStats(statsData);
  }, []);

  const loadBooks = useCallback(async (activeFilters, signal) => {
    setLoading(true);
    try {
      const { books: list, totalCount: count } = await getBooks(activeFilters, signal);
      setBooks(list);
      setTotalCount(count);
      setGlobalError(null);
    } catch (err) {
      if (err.name === "AbortError") return;
      setGlobalError({ message: err.message, details: err.details });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadMetadata(controller.signal).catch((err) => {
      if (err.name !== "AbortError") {
        setGlobalError({ message: err.message, details: err.details });
      }
    });
    return () => controller.abort();
  }, [loadMetadata]);

  useEffect(() => {
    const controller = new AbortController();
    loadBooks(filters, controller.signal);
    return () => controller.abort();
  }, [filters, loadBooks]);

  async function refreshAll() {
    await Promise.all([loadMetadata(), loadBooks(filters)]);
  }

  async function handleBookSubmit(payload) {
    if (editingBook) {
      await updateBook(editingBook.id, payload);
      setEditingBook(null);
    } else {
      await createBook(payload);
    }
    await refreshAll();
  }

  async function handleBookDelete(id) {
    setGlobalError(null);
    try {
      await deleteBook(id);
      if (editingBook?.id === id) setEditingBook(null);
      await refreshAll();
    } catch (err) {
      setGlobalError({ message: err.message, details: err.details });
    }
  }

  async function handleStatusChange(book, nextStatus) {
    setGlobalError(null);
    try {
      const patch = { status: nextStatus };
      if (nextStatus !== "finished" && book.rating !== null) {
        patch.rating = null;
      }
      await patchBook(book.id, patch);
      await refreshAll();
    } catch (err) {
      setGlobalError({ message: err.message, details: err.details });
    }
  }

  async function handleCreateAuthor(payload) {
    await createAuthor(payload);
    await loadMetadata();
  }

  async function handleDeleteAuthor(id) {
    await deleteAuthor(id);
    if (filters.author === id) {
      setFilters((prev) => ({ ...prev, author: "", page: 1 }));
    }
    await loadMetadata();
  }

  function handleTagClick(tag) {
    setFilters((prev) => ({
      ...prev,
      tag: prev.tag === tag ? "" : tag,
      page: 1
    }));
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Reading List Manager</h1>
        <p className="muted">MongoDB + Express + React</p>
      </header>

      {globalError && (
        <div className="error-box" role="alert">
          <strong>{globalError.message}</strong>
          {globalError.details && (
            <ul>
              {Object.entries(globalError.details).map(([field, msg]) => (
                <li key={field}>
                  <strong>{field}:</strong> {msg}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <StatsPanel stats={stats} onTagClick={handleTagClick} />

      <div className="top-layout">
        <BookForm
          authors={authors}
          editingBook={editingBook}
          onSubmit={handleBookSubmit}
          onCancel={() => setEditingBook(null)}
        />
        <AuthorsPanel
          authors={authors}
          onCreate={handleCreateAuthor}
          onDelete={handleDeleteAuthor}
        />
      </div>

      <BookFilters
        filters={filters}
        authors={authors}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <BookList
        books={books}
        loading={loading}
        onEdit={setEditingBook}
        onDelete={handleBookDelete}
        onStatusChange={handleStatusChange}
        onTagClick={handleTagClick}
      />

      <Pagination
        page={filters.page}
        limit={filters.limit}
        totalCount={totalCount}
        onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
      />
    </div>
  );
}