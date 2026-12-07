import { useEffect, useState } from 'react';
import {
  fetchAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} from '../api/authors.js';
import { useAuth } from '../AuthContext.jsx';
import { Navbar } from '../components/Navbar.jsx';

export function AuthorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [authors, setAuthors] = useState([]);
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchAuthors();
        setAuthors(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function resetForm() {
    setName('');
    setCountry('');
    setBirthYear('');
    setEditingId(null);
  }

  function startEdit(author) {
    setEditingId(author.id);
    setName(author.name || '');
    setCountry(author.country || '');
    setBirthYear(author.birthYear ?? '');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      name: name.trim(),
      country: country.trim(),
      birthYear: birthYear === '' ? null : Number(birthYear),
    };

    try {
      if (editingId) {
        const updated = await updateAuthor(editingId, payload);
        setAuthors((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        const created = await createAuthor(payload);
        setAuthors((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteAuthor(id);
      setAuthors((prev) => prev.filter((a) => a.id !== id));
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Shared Authors</h1>

        {error && <div className="error-box">{error}</div>}

        <form className="card form-grid" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Author' : 'Add Author'}</h3>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Country
            <input value={country} onChange={(e) => setCountry(e.target.value)} />
          </label>
          <label>
            Birth Year
            <input
              type="number"
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
            />
          </label>
          <div className="row-actions">
            <button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Update Author' : 'Add Author'}
            </button>
            {editingId && (
              <button type="button" className="secondary" onClick={resetForm} disabled={submitting}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className="card">
          <h2>Authors List</h2>
          {loading ? (
            <p>Loading authors...</p>
          ) : authors.length === 0 ? (
            <p>No authors found.</p>
          ) : (
            <ul className="item-list">
              {authors.map((author) => (
                <li key={author.id} className="card" style={{ marginBottom: 0 }}>
                  <strong>{author.name}</strong>
                  <div>
                    {author.country || 'Unknown country'}
                    {author.birthYear ? ` (${author.birthYear})` : ''}
                  </div>
                  {isAdmin && (
                    <div className="row-actions">
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => startEdit(author)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleDelete(author.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}