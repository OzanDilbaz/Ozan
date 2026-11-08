import { Link } from 'react-router-dom';

export const NotFound = () => (
  <div style={{ textAlign: 'center', marginTop: '50px' }}>
    <h2>404 - Page Not Found</h2>
    <p>We couldn't find what you were looking for.</p>
    <Link to="/">Go Home</Link>
  </div>
);