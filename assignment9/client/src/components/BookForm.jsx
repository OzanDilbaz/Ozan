import { useEffect, useState } from 'react';

const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

const EMPTY_FORM = {
  title: '',
  author: '',
  year: '',
  genre: 'fiction',
  read: false,
  rating: '',
};

export default function BookForm({ editingBook, onSubmit, onCancelEdit, submitting, error }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        year: String(editingBook.year),
        genre: editingBook.genre,
        read: editingBook.read,
        rating: editingBook.rating === null ? '' : String(editingBook.rating),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingBook]);

  function handleChange(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'read' && !value) {
        next.rating = '';
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const parsedYear = form.year.trim() === '' ? '' : Number(form.year);
    const payload = {
      title: form.title,
      author: form.author,
      year: parsedYear,
      genre: form.genre,
      read: form.read,
      rating: form.rating === '' ? null : Number(form.rating),
    };

    const ok = await onSubmit(payload);
    if (ok && !editingBook) {
      setForm(EMPTY_FORM);
    }
  }

  return (
    <section className="panel form-panel">
      <h2>{editingBook ? `Edit Book #${editingBook.id}` : 'Add a New Book'}</h2>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} noValidate className="book-form">
        <div className="form-grid">
          <label>
            Title
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Book title"
            />
          </label>

          <label>
            Author
            <input
              type="text"
              value={form.author}
              onChange={(e) => handleChange('author', e.target.value)}
              placeholder="Author name"
            />
          </label>

          <label>
            Year
            <input
              type="number"
              value={form.year}
              onChange={(e) => handleChange('year', e.target.value)}
              placeholder="e.g. 1999"
            />
          </label>

          <label>
            Genre
            <select
              value={form.genre}
              onChange={(e) => handleChange('genre', e.target.value)}
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.read}
              onChange={(e) => handleChange('read', e.target.checked)}
            />
            Already read
          </label>

          <label>
            Rating
            <select
              value={form.rating}
              disabled={!form.read}
              onChange={(e) => handleChange('rating', e.target.value)}
            >
              <option value="">No rating</option>
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  {r} / 5
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Saving...'
              : editingBook
                ? 'Save Changes (PUT)'
                : 'Add Book'}
          </button>

          {editingBook && (
            <button type="button" onClick={onCancelEdit} disabled={submitting}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}