import { useEffect, useState } from "react";

const EMPTY_BOOK = {
  title: "",
  author: "",
  status: "want-to-read",
  rating: "",
  pages: "",
  year: "",
  tagsText: "",
  notes: ""
};

export default function BookForm({ authors, editingBook, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_BOOK);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError(null);
    if (editingBook) {
      setForm({
        title: editingBook.title || "",
        author: editingBook.author?.id || editingBook.author || "",
        status: editingBook.status || "want-to-read",
        rating: editingBook.rating ?? "",
        pages: editingBook.pages ?? "",
        year: editingBook.year ?? "",
        tagsText: (editingBook.tags || []).join(", "),
        notes: editingBook.notes || ""
      });
    } else {
      setForm({
        ...EMPTY_BOOK,
        author: authors[0]?.id || ""
      });
    }
  }, [editingBook, authors]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "status" && value !== "finished") {
        next.rating = "";
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const tags = form.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: form.title,
      author: form.author,
      status: form.status,
      rating: form.rating === "" ? null : Number(form.rating),
      pages: form.pages === "" ? null : Number(form.pages),
      year: form.year === "" ? null : Number(form.year),
      tags,
      notes: form.notes
    };

    try {
      await onSubmit(payload);
      if (!editingBook) {
        setForm({ ...EMPTY_BOOK, author: authors[0]?.id || "" });
      }
    } catch (err) {
      setError({ message: err.message, details: err.details });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <h2>{editingBook ? "Edit Book" : "Add New Book"}</h2>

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

      <form className="book-form" onSubmit={handleSubmit}>
        <label>
          Title *
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Book title"
            required
          />
        </label>

        <label>
          Author *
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
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="want-to-read">Want to Read</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
          </select>
        </label>

        <label>
          Rating (1-5, finished only)
          <input
            type="number"
            name="rating"
            min="1"
            max="5"
            value={form.rating}
            onChange={handleChange}
            disabled={form.status !== "finished"}
            placeholder={form.status === "finished" ? "1 to 5" : "Finish book to rate"}
          />
        </label>

        <label>
          Pages
          <input
            type="number"
            name="pages"
            min="1"
            value={form.pages}
            onChange={handleChange}
            placeholder="e.g. 320"
          />
        </label>

        <label>
          Year
          <input
            type="number"
            name="year"
            min="1000"
            value={form.year}
            onChange={handleChange}
            placeholder="e.g. 1965"
          />
        </label>

        <label className="full-width">
          Tags (comma-separated)
          <input
            name="tagsText"
            value={form.tagsText}
            onChange={handleChange}
            placeholder="sci-fi, classic, politics"
          />
        </label>

        <label className="full-width">
          Notes
          <textarea
            name="notes"
            rows="2"
            value={form.notes}
            onChange={handleChange}
            placeholder="Short thoughts..."
          />
        </label>

        <div className="form-actions full-width">
          <button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : editingBook ? "Save Changes" : "Add Book"}
          </button>
          {editingBook && (
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}