import { useState } from "react";

const INITIAL_FORM = { name: "", country: "", birthYear: "", bio: "" };

export default function AuthorsPanel({ authors, onCreate, onDelete }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onCreate({
        name: form.name,
        country: form.country,
        birthYear: form.birthYear === "" ? null : Number(form.birthYear),
        bio: form.bio
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      setError({ message: err.message, details: err.details });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(author) {
    setError(null);
    try {
      await onDelete(author.id);
    } catch (err) {
      setError({ message: err.message, details: err.details });
    }
  }

  return (
    <section className="panel">
      <h2>Authors ({authors.length})</h2>

      {error && (
        <div className="error-box" role="alert">
          <strong>{error.message}</strong>
          {error.details && (
            <ul>
              {Object.entries(error.details).map(([field, msg]) => (
                <li key={field}>
                  <strong>{field}:</strong> {msg}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form className="author-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Author name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Country"
          value={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
        />
        <input
          type="number"
          placeholder="Birth year"
          value={form.birthYear}
          onChange={(e) => setForm({ ...form, birthYear: e.target.value })}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Author"}
        </button>
      </form>

      <ul className="author-list">
        {authors.map((author) => (
          <li key={author.id} className="author-item">
            <div>
              <strong>{author.name}</strong>
              {author.country && <span className="muted"> - {author.country}</span>}
              {author.birthYear && <span className="muted"> ({author.birthYear})</span>}
            </div>
            <button
              type="button"
              className="btn-danger btn-sm"
              onClick={() => handleDelete(author)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}