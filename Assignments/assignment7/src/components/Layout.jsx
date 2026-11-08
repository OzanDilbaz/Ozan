import { Outlet } from 'react-router-dom';
import { NavBar } from './NavBar';
import { useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const Layout = () => {
  const [theme] = useLocalStorage('shop_theme', 'light');


  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-theme' : 'dark-theme';
  }, [theme]);

  return (
    <div>
      <NavBar />
      <main style={{ padding: '20px' }}>
        <Outlet />
      </main>
      <footer style={{ marginTop: '50px', padding: '20px', borderTop: '1px solid #ccc', textAlign: 'center' }}>
        &copy; 2026 Small Online Shop Assignment
      </footer>
    </div>
  );
};