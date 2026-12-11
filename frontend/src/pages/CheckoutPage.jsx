import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function CheckoutPage() {
  const { config, cart, activeCoupon, user, refreshCart, clearCoupon, showToast } = useStore();
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    shipping_address: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
    payment_method: 'upi_card',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.name,
        customer_email: prev.customer_email || user.email,
        customer_phone: prev.customer_phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await api.placeOrder({
        ...form,
        coupon_code: activeCoupon || undefined,
      });
      setOrderConfirmation(order);
      await clearCoupon();
      await refreshCart('');
      showToast(`Order ${order.order_number} confirmed!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (orderConfirmation) {
    return (
      <>
        <SeoHead title={`Order Confirmed — ${config.store_name}`} description="Order confirmation receipt." />
        <div className="container section" style={{ maxWidth: 720 }}>
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <CheckCircle2 size={54} color="var(--green-800)" style={{ margin: '0 auto 14px' }} />
            <h1 style={{ fontFamily: 'var(--font-serif)', margin: '0 0 8px' }}>
              Thank You, {orderConfirmation.customer_name}!
            </h1>
            <p style={{ color: 'var(--ink-500)', marginBottom: 24 }}>
              Your order <strong>{orderConfirmation.order_number}</strong> is confirmed and being packed fresh.
            </p>

            <div style={{ textAlign: 'left', background: 'var(--cream-50)', padding: 20, borderRadius: 12, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span>Payment Method</span>
                <strong>{orderConfirmation.payment_method === 'upi_card' ? 'UPI / Card (Paid)' : 'Cash on Delivery'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span>Shipping To</span>
                <span>{orderConfirmation.city}, {orderConfirmation.state} – {orderConfirmation.pincode}</span>
              </div>
              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '12px 0' }} />
              {orderConfirmation.items.map((item) => (
                <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
                  <span>{item.product_name} × {item.quantity}</span>
                  <strong>₹{item.line_total_inr}</strong>
                </div>
              ))}
              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '12px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18 }}>
                <strong>Total Paid</strong>
                <strong style={{ color: 'var(--green-800)' }}>₹{orderConfirmation.total_inr}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
              <Link to="/my-account" className="btn btn-outline">View / Track Orders</Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SeoHead title={`Checkout — ${config.store_name}`} description="Secure checkout with UPI, Cards, and Cash on Delivery." />

      <section className="page-banner">
        <div className="container">
          <h1>Checkout</h1>
          <p>
            Free shipping above ₹{cart.free_shipping_threshold} • Standard shipping ₹{config.standard_shipping_fee} below threshold.
          </p>
        </div>
      </section>

      <div className="container" style={{ padding: '48px 0 80px' }}>
        {cart.items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', marginTop: 0 }}>Your cart is empty</h2>
            <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="story-split" style={{ alignItems: 'start', gridTemplateColumns: '1.35fr 1fr', gap: 32 }}>
            <div className="card form-grid">
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Delivery Details</h2>
              {error && <div className="alert alert-error">{error}</div>}

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="chk-name">Full Name</label>
                  <input
                    id="chk-name"
                    className="form-control"
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="chk-phone">Phone Number</label>
                  <input
                    id="chk-phone"
                    className="form-control"
                    required
                    placeholder="10-digit mobile number"
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="chk-email">Email Address</label>
                <input
                  id="chk-email"
                  type="email"
                  className="form-control"
                  required
                  value={form.customer_email}
                  onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="chk-addr">Street Address</label>
                <textarea
                  id="chk-addr"
                  rows={2}
                  className="form-control"
                  required
                  value={form.shipping_address}
                  onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="chk-city">City</label>
                  <input
                    id="chk-city"
                    className="form-control"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="chk-state">State</label>
                  <input
                    id="chk-state"
                    className="form-control"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="chk-pin">PIN Code</label>
                  <input
                    id="chk-pin"
                    className="form-control"
                    required
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="chk-notes">Delivery Note (Optional)</label>
                  <input
                    id="chk-notes"
                    className="form-control"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>

              <h3 style={{ fontFamily: 'var(--font-serif)', margin: '10px 0 4px' }}>Payment Method</h3>
              <label
                className="card"
                style={{
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  borderColor: form.payment_method === 'upi_card' ? 'var(--green-800)' : 'var(--border)',
                  background: form.payment_method === 'upi_card' ? 'var(--green-50)' : 'var(--surface)',
                }}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === 'upi_card'}
                  onChange={() => setForm({ ...form, payment_method: 'upi_card' })}
                />
                <CreditCard size={18} color="var(--green-800)" />
                <div>
                  <strong>UPI / Credit &amp; Debit Card / Net Banking</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-500)' }}>
                    Instant simulated Razorpay-style payment verification for demo checkout
                  </div>
                </div>
              </label>

              <label
                className="card"
                style={{
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  borderColor: form.payment_method === 'cod' ? 'var(--green-800)' : 'var(--border)',
                  background: form.payment_method === 'cod' ? 'var(--green-50)' : 'var(--surface)',
                }}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === 'cod'}
                  onChange={() => setForm({ ...form, payment_method: 'cod' })}
                />
                <Truck size={18} color="var(--green-800)" />
                <div>
                  <strong>Cash on Delivery (COD)</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-500)' }}>
                    Pay via cash or UPI QR at your doorstep
                  </div>
                </div>
              </label>
            </div>

            <aside className="card" style={{ display: 'grid', gap: 16 }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Order Review</h2>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span>{item.name} × {item.quantity}</span>
                  <strong>₹{item.line_total_inr}</strong>
                </div>
              ))}
              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '4px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>Subtotal</span>
                <span>₹{cart.subtotal_inr}</span>
              </div>
              {cart.discount_inr > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--green-800)' }}>
                  <span>Coupon ({cart.coupon_code})</span>
                  <span>-₹{cart.discount_inr}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>Shipping</span>
                <span>{cart.shipping_inr === 0 ? 'Free' : `₹${cart.shipping_inr}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <strong>Total (incl. GST)</strong>
                <strong style={{ color: 'var(--green-800)' }}>₹{cart.total_inr}</strong>
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                <ShieldCheck size={16} />
                {submitting ? 'Placing Order...' : `Place Order (₹${cart.total_inr})`}
              </button>
            </aside>
          </form>
        )}
      </div>
    </>
  );
}
