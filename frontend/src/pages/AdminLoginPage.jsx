import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const { config, user, loginSuccess, logout, showToast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const performAdminLogin = async (loginEmail, loginPassword) => {
    setError('');
    setBusy(true);
    try {
      const res = await api.login({ email: loginEmail, password: loginPassword });
      if (!res.user.is_admin) {
        setError('This account does not have administrator privileges. Please use User Login.');
        return;
      }
      await loginSuccess(res.access_token, res.user);
      showToast('Signed in to Admin Console');
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performAdminLogin(email, password);
  };

  return (
    <>
      <SeoHead
        title={`Admin Login — ${config.store_name}`}
        description="Sign in to the Vanilla Marketplace Administrator Console."
      />

      <section className="page-banner">
        <div className="container">
          <h1>Administrator Login</h1>
          <p>Access order fulfillment, product inventory, contact messages, and B2B inquiries.</p>
        </div>
      </section>

      <div className="container section" style={{ maxWidth: 520 }}>
        {user?.is_admin ? (
          <div className="card" style={{ textAlign: 'center', display: 'grid', gap: 16 }}>
            <ShieldCheck size={42} color="var(--green-800)" style={{ marginInline: 'auto' }} />
            <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>
              Signed in as {user.name}
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-500)' }}>{user.email}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/admin" className="btn btn-primary">Open Admin Dashboard</Link>
              <button type="button" className="btn btn-outline" onClick={logout}>Sign Out</button>
            </div>
          </div>
        ) : (
          <div className="card form-grid">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={24} color="var(--gold-600)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Admin Portal Sign-In</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-grid">
              <div>
                <label className="form-label" htmlFor="adm-email">Admin Email</label>
                <input
                  id="adm-email"
                  type="email"
                  className="form-control"
                  required
                  placeholder="admin@vanillamarketplace.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="adm-pass">Password</label>
                <input
                  id="adm-pass"
                  type="password"
                  className="form-control"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Verifying...' : 'Sign In as Admin'}
              </button>
            </form>

            <div style={{ padding: 14, borderRadius: 10, background: 'var(--gold-100)', border: '1px solid rgba(168,117,31,0.3)', fontSize: 13 }}>
              <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--ink-900)' }}>
                Demo Admin Credentials:
              </div>
              <div style={{ marginBottom: 10, color: 'var(--ink-700)' }}>
                Email: <code>admin@vanillamarketplace.in</code> &nbsp;|&nbsp; Password: <code>Admin@1234</code>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setEmail('admin@vanillamarketplace.in');
                    setPassword('Admin@1234');
                  }}
                >
                  Fill Credentials
                </button>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  disabled={busy}
                  onClick={() => performAdminLogin('admin@vanillamarketplace.in', 'Admin@1234')}
                >
                  One-Click Admin Sign In
                </button>
              </div>
            </div>

            <div style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-500)' }}>
              Shopping as a customer?{' '}
              <Link to="/login" style={{ color: 'var(--green-800)', fontWeight: 700 }}>
                Go to User Login →
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
