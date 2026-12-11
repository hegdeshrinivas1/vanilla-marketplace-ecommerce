import { Link } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeCartItem,
  } = useStore();

  if (!cartDrawerOpen) return null;

  const pct = Math.min(
    100,
    Math.round((cart.subtotal_inr / Math.max(1, cart.free_shipping_threshold)) * 100)
  );

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartDrawerOpen(false);
      }}
    >
      <aside className="cart-drawer">
        <div className="drawer-header">
          <h2>Your Cart ({cart.total_quantity})</h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close cart drawer"
            onClick={() => setCartDrawerOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="shipping-progress">
          {cart.amount_to_free_shipping === 0 && cart.subtotal_inr > 0 ? (
            <strong>You unlocked FREE pan-India shipping!</strong>
          ) : (
            <span>
              Add <strong>₹{cart.amount_to_free_shipping}</strong> more for free shipping (orders above ₹
              {cart.free_shipping_threshold})
            </span>
          )}
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <p style={{ color: 'var(--ink-500)', marginBottom: 18 }}>
                Your botanical pantry cart is currently empty.
              </p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setCartDrawerOpen(false)}
              >
                Explore Products
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="drawer-item">
                <img src={item.image_url} alt={item.image_alt} />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <Link
                      to={`/product/${item.slug}`}
                      style={{ fontWeight: 700, fontSize: 15 }}
                      onClick={() => setCartDrawerOpen(false)}
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeCartItem(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-500)', margin: '2px 0 10px' }}>
                    {item.net_weight_label} • ₹{item.price_inr}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="qty-control">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong style={{ color: 'var(--green-800)' }}>₹{item.line_total_inr}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 14 }}>
              <span>Subtotal</span>
              <strong>₹{cart.subtotal_inr}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: 14, color: 'var(--ink-500)' }}>
              <span>Shipping</span>
              <span>{cart.shipping_inr === 0 ? 'Free' : `₹${cart.shipping_inr}`}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Link
                to="/cart"
                className="btn btn-outline"
                onClick={() => setCartDrawerOpen(false)}
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                className="btn btn-primary"
                onClick={() => setCartDrawerOpen(false)}
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
