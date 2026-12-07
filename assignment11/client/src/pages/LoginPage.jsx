import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export function LoginPage() {
  const { user, token, sessionMessage, clearSessionMessage, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const destination = location.state?.from?.pathname || '/books';

  if (user && token) {
    return <Navigate to={destination} replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setInfo('');
    clearSessionMessage();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        navigate(destination, { replace: true });
      } else {
        await register(email, password);
        setPassword('');
        setMode('login');
        setInfo('Account created. Please log in.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <div className="card auth-box">
        <h2>{mode === 'login' ? 'Log In' : 'Create Account'}</h2>

        {sessionMessage && <div className="info-box">{sessionMessage}</div>}
        {info && <div className="info-box">{info}</div>}
        {error && <div className="error-box">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>
          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log In'
                : 'Register'}
          </button>
        </form>

        <div className="row-actions" style={{ marginTop: 16 }}>
          {mode === 'login' ? (
            <button
              type="button"
              className="secondary"
              onClick={() => switchMode('register')}
              disabled={submitting}
            >
              Need an account? Register
            </button>
          ) : (
            <button
              type="button"
              className="secondary"
              onClick={() => switchMode('login')}
              disabled={submitting}
            >
              Already have an account? Log In
            </button>
          )}
        </div>
      </div>
    </main>
  );
}