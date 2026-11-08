import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/cartStore';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const NavBar = () => {
  const { user, dispatch } = useAuth();
  const itemCount = useCartStore((state) => 
    state.items.reduce((total, item) => total + item.quantity, 0)
  );
  
  const [theme, setTheme] = useLocalStorage('shop_theme', 'light');

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
    document.body.className = theme === 'light' ? 'dark-theme' : 'light-theme';
  };

  const handleLogout = () => {
    dispatch({ type: 'LOGGED_OUT' });
  };

  const linkClass = ({ isActive }) => isActive ? 'nav-link active' : 'nav-link';

  return (
    <nav style={{ display: 'flex', gap: '15px', padding: '20px', borderBottom: '1px solid #ccc' }}>
      <NavLink to="/" className={linkClass}>Home</NavLink>
      <NavLink to="/products" className={linkClass}>Products</NavLink>
      <NavLink to="/cart" className={linkClass}>Cart ({itemCount})</NavLink>
      
      <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
        <button onClick={toggleTheme}>
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
        {user ? (
          <>
            <span>Hello, {user.username}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <NavLink to="/login" className={linkClass}>Login</NavLink>
        )}
      </div>
    </nav>
  );
};