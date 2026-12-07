export default function BookFilters({ filters, authors, onChange, onReset }) {
  function handleField(name, value) {
    onChange({ ...filters, [name]: value, page: 1 });
  }

  return (
    <section className="panel filters-panel">
      <input
        type="search"
        placeholder="Search title or notes..."
        value={filters.q}
        onChange={(e) => handleField("q", e.target.value)}
      />

      <select value={filters.status} onChange={(e) => handleField("status", e.target.value)}>
        <option value="">All statuses</option>
        <option value="want-to-read">Want to Read</option>
        <option value="reading">Reading</option>
        <option value="finished">Finished</option>
      </select>

      <select value={filters.author} onChange={(e) => handleField("author", e.target.value)}>
        <option value="">All authors</option>
        {authors.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Filter by tag..."
        value={filters.tag}
        onChange={(e) => handleField("tag", e.target.value)}
      />

      <select value={filters.sort} onChange={(e) => handleField("sort", e.target.value)}>
        <option value="-createdAt">Newest first</option>
        <option value="createdAt">Oldest first</option>
        <option value="title">Title (A-Z)</option>
        <option value="-title">Title (Z-A)</option>
        <option value="-rating">Highest rated</option>
        <option value="-year">Newest publication</option>
      </select>

      <button type="button" className="btn-secondary" onClick={onReset}>
        Reset
      </button>
    </section>
  );
}