export default function StatsPanel({ stats, loading, error }) {
  if (loading) {
    return <section className="panel">Loading statistics...</section>;
  }

  if (error) {
    return <section className="panel error-box">Stats error: {error}</section>;
  }

  if (!stats) {
    return null;
  }

  const genreEntries = Object.entries(stats.byGenre);

  return (
    <section className="panel stats-panel">
      <h2>Statistics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Read</span>
          <strong>{stats.read}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unread</span>
          <strong>{stats.unread}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg. Rating</span>
          <strong>{stats.averageRating === null ? 'N/A' : stats.averageRating}</strong>
        </div>
      </div>

      {genreEntries.length > 0 && (
        <div className="genre-stats">
          <span className="stat-label">By Genre:</span>
          {genreEntries.map(([genre, count]) => (
            <span key={genre} className="tag">
              {genre}: {count}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}