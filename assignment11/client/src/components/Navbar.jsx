import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <nav className="nav-links">
        <strong>Reading List</strong>
        <Link to="/books">Books</Link>
        <Link to="/authors">Authors</Link>
      </nav>
      {user && (
        <div className="nav-user">
          <span>{user.email}</span>
          <span className="badge">{user.role}</span>
          <button type="button" className="secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
    </header>
  );
}