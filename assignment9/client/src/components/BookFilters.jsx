const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

export default function BookFilters({ filters, onChange, onReset }) {
  function handleFieldChange(field, value) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  return (
    <section className="panel filters-panel">
      <h2>Search &amp; Filter</h2>
      <div className="filters-row">
        <input
          type="text"
          placeholder="Search title or author..."
          value={filters.q}
          onChange={(e) => handleFieldChange('q', e.target.value)}
        />

        <select
          value={filters.genre}
          onChange={(e) => handleFieldChange('genre', e.target.value)}
        >
          <option value="">All genres</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          value={filters.read}
          onChange={(e) => handleFieldChange('read', e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="true">Read</option>
          <option value="false">Unread</option>
        </select>

        <select
          value={filters.sort}
          onChange={(e) => handleFieldChange('sort', e.target.value)}
        >
          <option value="">Sort by ID</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="year">Year</option>
          <option value="rating">Rating</option>
        </select>

        <select
          value={filters.order}
          onChange={(e) => handleFieldChange('order', e.target.value)}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>

        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  );
}