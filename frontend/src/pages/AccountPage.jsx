import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function AccountPage() {
  const { config, user, loginSuccess, logout, showToast } = useStore();
  const [mode, setMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [orders, setOrders] = useState([]);
  const [trackForm, setTrackForm] = useState({ orderNumber: '', email: '' });
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackErr, setTrackErr] = useState('');

  useEffect(() => {
    if (user) {
      api.getMyOrders().then(setOrders).catch(() => {});
    } else {
      setOrders([]);
    }
  }, [user]);

  const performAuth = async (emailVal, passwordVal) => {
    setAuthErr('');
    setAuthBusy(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email: emailVal, password: passwordVal })
          : await api.register({
              name: authForm.name,
              email: emailVal,
              phone: '',
              password: passwordVal,
            });
      await loginSuccess(res.access_token, res.user);
      showToast(`Welcome, ${res.user.name}!`);
    } catch (err) {
      setAuthErr(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    performAuth(authForm.email, authForm.password);
  };

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    setTrackErr('');
    setTrackedOrder(null);
    try {
      const res = await api.trackOrder(trackForm.orderNumber, trackForm.email);
      setTrackedOrder(res);
    } catch (err) {
      setTrackErr(err.message);
    }
  };

  return (
    <>
      <SeoHead
        title={`${user ? 'My Account' : 'User Login'} — ${config.store_name}`}
        description="Sign in to your Vanilla Marketplace customer account, register, or track guest orders."
      />

      <section className="page-banner">
        <div className="container">
          <h1>{user ? `Welcome, ${user.name}` : 'User Login & Order Tracking'}</h1>
          <p>Sign in as a customer to view your orders, create a new account, or track a delivery.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '48px 0 80px' }}>
        {user ? (
          <div style={{ display: 'grid', gap: 28 }}>
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 6px' }}>{user.name}</h2>
                <div style={{ color: 'var(--ink-500)', fontSize: 14 }}>
                  {user.email} • Role:{' '}
                  <strong>{user.is_admin ? 'Administrator' : 'Customer'}</strong>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {user.is_admin && (
                  <Link to="/admin" className="btn btn-gold btn-sm">Open Admin Dashboard</Link>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
                  Sign Out
                </button>
              </div>
            </div>

            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', marginBottom: 16 }}>Order History</h2>
              {orders.length === 0 ? (
                <div className="card">
                  You have not placed an order yet. <Link to="/shop" style={{ color: 'var(--green-800)', fontWeight: 700 }}>Browse our catalog →</Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 16 }}>
                  {orders.map((ord) => (
                    <div key={ord.id} className="card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                        <div>
                          <strong>{ord.order_number}</strong>
                          <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>
                            {new Date(ord.created_at).toLocaleDateString()} • {ord.payment_method === 'upi_card' ? 'UPI / Card' : 'Cash on Delivery'}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ background: 'var(--green-100)', color: 'var(--green-900)', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>
                            {ord.order_status}
                          </span>
                          <div style={{ fontWeight: 900, fontSize: 18, color: 'var(--green-800)', marginTop: 4 }}>
                            ₹{ord.total_inr}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: 14, color: 'var(--ink-700)' }}>
                        {ord.items.map((i) => `${i.product_name} (×${i.quantity})`).join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="story-split" style={{ alignItems: 'start', gap: 36 }}>
            <div className="card">
              <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => { setMode('login'); setAuthErr(''); }}
                >
                  User Sign In
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => { setMode('register'); setAuthErr(''); }}
                >
                  Create Account
                </button>
              </div>

              {authErr && <div className="alert alert-error">{authErr}</div>}

              <form onSubmit={handleAuthSubmit} className="form-grid">
                {mode === 'register' && (
                  <div>
                    <label className="form-label" htmlFor="acc-name">Full Name</label>
                    <input
                      id="acc-name"
                      className="form-control"
                      required
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <label className="form-label" htmlFor="acc-email">Email Address</label>
                  <input
                    id="acc-email"
                    type="email"
                    className="form-control"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="form-label" htmlFor="acc-pass">Password</label>
                  <input
                    id="acc-pass"
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={authBusy}>
                  {authBusy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              {mode === 'login' && (
                <div style={{ marginTop: 22, padding: 14, borderRadius: 10, background: 'var(--cream-50)', border: '1px solid var(--border)', fontSize: 13 }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>Demo Customer Credentials:</div>
                  <div style={{ marginBottom: 10, color: 'var(--ink-700)' }}>
                    Email: <code>customer@vanillamarketplace.in</code> &nbsp;|&nbsp; Password: <code>Customer@1234</code>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setAuthForm({ ...authForm, email: 'customer@vanillamarketplace.in', password: 'Customer@1234' })}
                    >
                      Fill Customer Demo
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={authBusy}
                      onClick={() => performAuth('customer@vanillamarketplace.in', 'Customer@1234')}
                    >
                      One-Click Customer Sign In
                    </button>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 18, fontSize: 14, color: 'var(--ink-500)' }}>
                Store administrator?{' '}
                <Link to="/admin-login" style={{ color: 'var(--gold-600)', fontWeight: 700 }}>
                  Open Admin Login →
                </Link>
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 10px' }}>Track a Guest Order</h2>
              <p style={{ color: 'var(--ink-500)', fontSize: 14, marginTop: 0 }}>
                Enter the order reference (e.g. <code>VM-2026...</code>) and the email used at checkout.
              </p>

              {trackErr && <div className="alert alert-error">{trackErr}</div>}

              <form onSubmit={handleTrackSubmit} className="form-grid">
                <div>
                  <label className="form-label" htmlFor="trk-num">Order Number</label>
                  <input
                    id="trk-num"
                    className="form-control"
                    required
                    placeholder="VM-20261209-XXXXXX"
                    value={trackForm.orderNumber}
                    onChange={(e) => setTrackForm({ ...trackForm, orderNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="trk-email">Checkout Email</label>
                  <input
                    id="trk-email"
                    type="email"
                    className="form-control"
                    required
                    value={trackForm.email}
                    onChange={(e) => setTrackForm({ ...trackForm, email: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-outline">Check Order Status</button>
              </form>

              {trackedOrder && (
                <div className="alert alert-success" style={{ marginTop: 16, marginBottom: 0 }}>
                  <div><strong>Order {trackedOrder.order_number}</strong> — Status: <strong>{trackedOrder.order_status.toUpperCase()}</strong></div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>
                    Total: ₹{trackedOrder.total_inr} ({trackedOrder.items.length} item(s)) • {trackedOrder.city}, {trackedOrder.state}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
