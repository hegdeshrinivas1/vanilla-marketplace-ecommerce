import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function AdminPage() {
  const { config, categories, user, showToast } = useStore();
  const [tab, setTab] = useState('orders');
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [b2bLeads, setB2bLeads] = useState([]);
  const [subscribers, setSubscribers] = useState([]);

  const [newProd, setNewProd] = useState({
    name: '',
    slug: '',
    category_id: '',
    origin: 'India',
    grade: 'Grade A Gourmet',
    net_weight_label: '50 g',
    price_inr: 399,
    compare_at_price_inr: '',
    stock_qty: 25,
    sku: '',
    short_description: '',
    description: '',
    image_url: '/images/prod-vanilla-beans.jpg',
    image_alt: 'Organic botanical spice product',
  });
  const [prodErr, setProdErr] = useState('');

  const loadAll = () => {
    api.adminOverview().then(setOverview).catch(() => {});
    api.adminOrders().then(setOrders).catch(() => {});
    api.getProducts({ page_size: 50 }).then((r) => setProducts(r.items)).catch(() => {});
    api.adminMessages().then(setMessages).catch(() => {});
    api.adminB2B().then(setB2bLeads).catch(() => {});
    api.adminSubscribers().then(setSubscribers).catch(() => {});
  };

  useEffect(() => {
    if (user?.is_admin) {
      loadAll();
    }
  }, [user]);

  useEffect(() => {
    if (categories.length > 0 && !newProd.category_id) {
      setNewProd((prev) => ({ ...prev, category_id: String(categories[0].id) }));
    }
  }, [categories, newProd.category_id]);

  if (!user?.is_admin) {
    return (
      <>
        <SeoHead title={`Admin Access — ${config.store_name}`} description="Admin console." />
        <div className="container section" style={{ maxWidth: 600, textAlign: 'center' }}>
          <div className="card">
            <h1>Administrator Sign-In Required</h1>
            <p style={{ color: 'var(--ink-500)' }}>
              Sign in via Admin Login to access order fulfillment, catalog management, and customer inquiries.
            </p>
            <Link to="/admin-login" className="btn btn-primary">
              Go to Admin Login
            </Link>
          </div>
        </div>
      </>
    );
  }

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await api.adminUpdateOrderStatus(orderId, nextStatus);
      showToast('Order status updated');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setProdErr('');
    try {
      await api.adminCreateProduct({
        ...newProd,
        category_id: Number(newProd.category_id),
        price_inr: Number(newProd.price_inr),
        compare_at_price_inr: newProd.compare_at_price_inr ? Number(newProd.compare_at_price_inr) : null,
        stock_qty: Number(newProd.stock_qty),
      });
      showToast('Product created!');
      setNewProd((prev) => ({
        ...prev,
        name: '',
        slug: '',
        sku: '',
        short_description: '',
        description: '',
      }));
      loadAll();
    } catch (err) {
      setProdErr(err.message);
    }
  };

  return (
    <>
      <SeoHead title={`Admin Console — ${config.store_name}`} description="Manage orders, catalog, messages, and subscribers." />

      <section className="page-banner">
        <div className="container">
          <h1>Store Admin Console</h1>
          <p>Manage storefront orders, catalog inventory, customer inquiries, and subscribers.</p>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 0 80px' }}>
        {overview && (
          <div className="trust-grid" style={{ marginBottom: 32 }}>
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>Total Orders</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--green-800)' }}>{overview.orders}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>Total Revenue</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--green-800)' }}>₹{overview.revenue_inr}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>Catalog Products</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--green-800)' }}>{overview.products}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>Leads &amp; Subscribers</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--green-800)' }}>
                {overview.contact_messages + overview.b2b_inquiries + overview.newsletter_subscribers}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            ['orders', `Orders (${orders.length})`],
            ['products', `Products (${products.length})`],
            ['messages', `Contact (${messages.length})`],
            ['b2b', `B2B Leads (${b2bLeads.length})`],
            ['subscribers', `Subscribers (${subscribers.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${tab === key ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {orders.length === 0 ? (
              <div className="card">No orders placed yet.</div>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
                  <div>
                    <strong>{ord.order_number}</strong> — {ord.customer_name} ({ord.customer_email})
                    <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>
                      {ord.city}, {ord.state} • {ord.items.map((i) => `${i.product_name} ×${i.quantity}`).join(', ')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <strong style={{ color: 'var(--green-800)' }}>₹{ord.total_inr}</strong>
                    <select
                      className="filter-select"
                      style={{ width: 150 }}
                      value={ord.order_status}
                      onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                    >
                      <option value="confirmed">confirmed</option>
                      <option value="packed">packed</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'products' && (
          <div style={{ display: 'grid', gap: 28 }}>
            <form className="card form-grid" onSubmit={handleCreateProduct}>
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Add New Product</h2>
              {prodErr && <div className="alert alert-error">{prodErr}</div>}

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="np-name">Product Name</label>
                  <input
                    id="np-name"
                    className="form-control"
                    required
                    value={newProd.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewProd((prev) => ({
                        ...prev,
                        name: val,
                        slug: val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="np-slug">URL Slug</label>
                  <input
                    id="np-slug"
                    className="form-control"
                    required
                    value={newProd.slug}
                    onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="np-cat">Category</label>
                  <select
                    id="np-cat"
                    className="form-control"
                    value={newProd.category_id}
                    onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="np-sku">SKU</label>
                  <input
                    id="np-sku"
                    className="form-control"
                    required
                    placeholder="VM-NEW-01"
                    value={newProd.sku}
                    onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div>
                  <label className="form-label" htmlFor="np-price">Price (INR ₹)</label>
                  <input
                    id="np-price"
                    type="number"
                    className="form-control"
                    required
                    value={newProd.price_inr}
                    onChange={(e) => setNewProd({ ...newProd, price_inr: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="np-weight">Net Weight / Pack Label</label>
                  <input
                    id="np-weight"
                    className="form-control"
                    required
                    value={newProd.net_weight_label}
                    onChange={(e) => setNewProd({ ...newProd, net_weight_label: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="np-short">Short Description</label>
                <input
                  id="np-short"
                  className="form-control"
                  required
                  value={newProd.short_description}
                  onChange={(e) => setNewProd({ ...newProd, short_description: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="np-desc">Full Description</label>
                <textarea
                  id="np-desc"
                  rows={2}
                  className="form-control"
                  required
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                Add Product to Catalog
              </button>
            </form>

            <div style={{ display: 'grid', gap: 12 }}>
              {products.map((p) => (
                <div key={p.id} className="card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <strong>{p.name}</strong> <span style={{ fontSize: 13, color: 'var(--ink-500)' }}>({p.sku})</span>
                    <div style={{ fontSize: 13, color: 'var(--ink-500)' }}>
                      {p.category_name} • Stock: {p.stock_qty} • ₹{p.price_inr}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      await api.adminUpdateProduct(p.id, { stock_qty: p.stock_qty + 10 });
                      showToast(`Restocked +10 for ${p.name}`);
                      loadAll();
                    }}
                  >
                    +10 Stock
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'messages' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {messages.length === 0 ? (
              <div className="card">No contact form messages yet.</div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="card">
                  <strong>{m.subject}</strong> — {m.name} ({m.email})
                  <p style={{ margin: '8px 0 0', color: 'var(--ink-700)' }}>{m.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'b2b' && (
          <div style={{ display: 'grid', gap: 14 }}>
            {b2bLeads.length === 0 ? (
              <div className="card">No wholesale inquiries yet.</div>
            ) : (
              b2bLeads.map((l) => (
                <div key={l.id} className="card">
                  <strong>{l.company_name}</strong> ({l.contact_name} — {l.email})
                  <div style={{ fontSize: 13, color: 'var(--green-800)', marginTop: 4 }}>
                    Interest: {l.product_interest} • Monthly Est: {l.estimated_monthly_qty}
                  </div>
                  {l.message && <p style={{ margin: '8px 0 0', color: 'var(--ink-700)' }}>{l.message}</p>}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'subscribers' && (
          <div className="card">
            {subscribers.length === 0 ? (
              'No newsletter subscribers yet.'
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {subscribers.map((s) => (
                  <li key={s.id} style={{ marginBottom: 6 }}>
                    {s.email} <span style={{ color: 'var(--ink-500)', fontSize: 12.5 }}>({new Date(s.created_at).toLocaleDateString()})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
}
