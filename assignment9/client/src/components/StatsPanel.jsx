export default function StatsPanel({ stats, onTagClick }) {
  if (!stats) return null;

  return (
    <section className="panel stats-panel">
      <div className="stats-grid">
        <div className="stat-box">
          <span className="stat-label">Total Books</span>
          <strong className="stat-value">{stats.totalBooks}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Authors</span>
          <strong className="stat-value">{stats.totalAuthors}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Finished</span>
          <strong className="stat-value">{stats.byStatus?.finished ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Reading</span>
          <strong className="stat-value">{stats.byStatus?.reading ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Want to Read</span>
          <strong className="stat-value">{stats.byStatus?.["want-to-read"] ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Avg Rating</span>
          <strong className="stat-value">
            {stats.averageRating !== null ? `${stats.averageRating} / 5` : "-"}
          </strong>
        </div>
      </div>

      {stats.topTags?.length > 0 && (
        <div className="top-tags">
          <span className="muted">Top tags:</span>
          {stats.topTags.map((item) => (
            <button
              key={item.tag}
              type="button"
              className="tag-chip"
              onClick={() => onTagClick(item.tag)}
            >
              #{item.tag} ({item.count})
            </button>
          ))}
        </div>
      )}
    </section>
  );
}