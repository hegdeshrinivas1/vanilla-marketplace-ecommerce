import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function CartPage() {
  const {
    config,
    cart,
    activeCoupon,
    updateCartQty,
    removeCartItem,
    applyCoupon,
    clearCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState(activeCoupon || '');
  const [couponErr, setCouponErr] = useState('');

  useEffect(() => {
    if (cart.coupon_code) {
      setCouponErr('');
    }
  }, [cart.coupon_code]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponErr('');
    if (!couponInput.trim()) return;
    try {
      await applyCoupon(couponInput);
      setCouponErr('');
    } catch (err) {
      setCouponErr(err.message);
    }
  };

  return (
    <>
      <SeoHead title={`Your Cart — ${config.store_name}`} description="Review items in your cart and calculate shipping." />

      <section className="page-banner">
        <div className="container">
          <h1>Shopping Cart</h1>
          <p>Free shipping on all orders above ₹{cart.free_shipping_threshold}.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '48px 0 80px' }}>
        {cart.items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 56 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', marginTop: 0 }}>Your cart is empty</h2>
            <p style={{ color: 'var(--ink-500)', marginBottom: 24 }}>
              Discover freshly cured vanilla beans, pure bourbon extracts, and authentic spices.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="story-split" style={{ alignItems: 'start', gridTemplateColumns: '1.45fr 1fr', gap: 32 }}>
            <div style={{ display: 'grid', gap: 16 }}>
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{ display: 'flex', gap: 18, alignItems: 'center', padding: 18 }}
                >
                  <img
                    src={item.image_url}
                    alt={item.image_alt}
                    style={{ width: 88, height: 88, objectFit: 'cover', borderRadius: 10 }}
                  />
                  <div style={{ flex: 1 }}>
                    <Link to={`/product/${item.slug}`} style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 600 }}>
                      {item.name}
                    </Link>
                    <div style={{ fontSize: 13, color: 'var(--ink-500)', margin: '4px 0 10px' }}>
                      {item.net_weight_label} • ₹{item.price_inr} each
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div className="qty-control">
                        <button type="button" onClick={() => updateCartQty(item.id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateCartQty(item.id, item.quantity + 1)}>+</button>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeCartItem(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--green-800)' }}>
                    ₹{item.line_total_inr}
                  </div>
                </div>
              ))}
            </div>

            <aside className="card" style={{ display: 'grid', gap: 18 }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Order Summary</h2>

              <form onSubmit={handleApplyCoupon} style={{ display: 'grid', gap: 8 }}>
                <label className="form-label" htmlFor="cart-coupon">
                  <Tag size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Promo Code (Try <strong>VANILLA10</strong> or <strong>ORGANIC15</strong>)
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="cart-coupon"
                    className="form-control"
                    placeholder="Enter coupon code"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponErr) setCouponErr('');
                    }}
                  />
                  <button type="submit" className="btn btn-outline btn-sm">
                    Apply
                  </button>
                </div>
                {couponErr && <span style={{ color: 'var(--crimson-600)', fontSize: 13 }}>{couponErr}</span>}
                {cart.coupon_code && (
                  <div style={{ fontSize: 13, color: 'var(--green-800)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Applied: <strong>{cart.coupon_code}</strong> ({cart.coupon_description})</span>
                    <button
                      type="button"
                      onClick={clearCoupon}
                      style={{ background: 'none', border: 'none', color: 'var(--crimson-600)', cursor: 'pointer', fontWeight: 700 }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'grid', gap: 10, fontSize: 15 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <strong>₹{cart.subtotal_inr}</strong>
                </div>
                {cart.discount_inr > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green-800)' }}>
                    <span>Discount ({cart.coupon_code})</span>
                    <strong>-₹{cart.discount_inr}</strong>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping</span>
                  <strong>{cart.shipping_inr === 0 ? 'Free' : `₹${cart.shipping_inr}`}</strong>
                </div>
                {cart.amount_to_free_shipping > 0 && (
                  <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>
                    Add ₹{cart.amount_to_free_shipping} more to unlock free shipping (orders ≥ ₹{cart.free_shipping_threshold}).
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 12, fontSize: 19 }}>
                  <strong>Total (incl. GST)</strong>
                  <strong style={{ color: 'var(--green-800)' }}>₹{cart.total_inr}</strong>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-primary" style={{ width: '100%' }}>
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
