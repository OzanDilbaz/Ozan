import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  title: '',
  author: '',
  genre: '',
  status: 'want-to-read',
  rating: '',
  tags: '',
  notes: '',
};

export function BookForm({ authors, editingBook, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title || '',
        author: editingBook.author?.id || editingBook.author || '',
        genre: editingBook.genre || '',
        status: editingBook.status || 'want-to-read',
        rating: editingBook.rating ?? '',
        tags: Array.isArray(editingBook.tags) ? editingBook.tags.join(', ') : '',
        notes: editingBook.notes || '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        author: authors[0]?.id || '',
      });
    }
  }, [editingBook, authors]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      title: form.title.trim(),
      author: form.author,
      genre: form.genre.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      notes: form.notes.trim(),
    };
    const ok = await onSubmit(payload);
    if (ok && !editingBook) {
      setForm({ ...EMPTY_FORM, author: authors[0]?.id || '' });
    }
  }

  return (
    <form className="card form-grid" onSubmit={handleSubmit}>
      <h3>{editingBook ? 'Edit Book' : 'Add Book'}</h3>
      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} required />
      </label>
      <label>
        Author
        <select name="author" value={form.author} onChange={handleChange} required>
          <option value="">Select an author</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Genre
        <input name="genre" value={form.genre} onChange={handleChange} required />
      </label>
      <label>
        Status
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="want-to-read">Want to read</option>
          <option value="reading">Reading</option>
          <option value="finished">Finished</option>
        </select>
      </label>
      <label>
        Rating (1-5)
        <input
          name="rating"
          type="number"
          min="1"
          max="5"
          value={form.rating}
          onChange={handleChange}
        />
      </label>
      <label>
        Tags (comma separated)
        <input name="tags" value={form.tags} onChange={handleChange} />
      </label>
      <label>
        Notes
        <textarea name="notes" rows="2" value={form.notes} onChange={handleChange} />
      </label>
      <div className="row-actions">
        <button type="submit" disabled={submitting || authors.length === 0}>
          {submitting ? 'Saving...' : editingBook ? 'Update Book' : 'Add Book'}
        </button>
        {editingBook && (
          <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}