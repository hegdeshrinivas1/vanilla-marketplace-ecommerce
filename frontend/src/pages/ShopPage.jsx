import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import { api } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

const ORIGINS = ['All', 'India', 'Madagascar', 'Sri Lanka'];

export function ShopPage() {
  const { config, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const category = searchParams.get('category') || 'all';
  const origin = searchParams.get('origin') || 'All';
  const sort = searchParams.get('sort') || 'featured';
  const search = searchParams.get('search') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const fetchProducts = () => {
    setLoading(true);
    setApiError('');
    return api
      .getProducts({
        category: category !== 'all' ? category : undefined,
        origin: origin !== 'All' ? origin : undefined,
        sort,
        search: search || undefined,
        page,
        page_size: 9,
      })
      .then((res) => setData(res))
      .catch((err) => {
        setApiError(err.message || 'Unable to connect to the FastAPI backend on port 8000.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setApiError('');
    api
      .getProducts({
        category: category !== 'all' ? category : undefined,
        origin: origin !== 'All' ? origin : undefined,
        sort,
        search: search || undefined,
        page,
        page_size: 9,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setApiError(err.message || 'Unable to connect to the FastAPI backend on port 8000.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, origin, sort, search, page]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'all' || v === 'All') {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
    if (updates.page === undefined) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const activeCategoryName =
    category === 'all'
      ? 'Our Collection'
      : categories.find((c) => c.slug === category)?.name || 'Our Collection';

  return (
    <>
      <SeoHead
        title={`${activeCategoryName} — ${config.store_name}`}
        description="Browse pure Grade A vanilla beans, extracts, bean paste, powder, vanilla sugar, Ceylon cinnamon, cocoa, and spice extracts."
      />

      <section className="page-banner">
        <div className="container">
          <h1>{activeCategoryName}</h1>
          <p>
            Single-origin organic vanilla &amp; spices, ethically sourced and GST-inclusive. Free
            shipping above ₹{config.free_shipping_threshold}.
          </p>
        </div>
      </section>

      <section className="container shop-layout">
        <aside className="shop-sidebar" aria-label="Product filters">
          <div className="filter-block">
            <h2 className="filter-heading">Search Catalog</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFilter({ search: searchDraft.trim() });
              }}
              style={{ display: 'flex', gap: 6 }}
            >
              <input
                type="search"
                className="form-control"
                placeholder="Search spices..."
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" aria-label="Apply search">
                <Search size={15} />
              </button>
            </form>
          </div>

          <div className="filter-block">
            <label htmlFor="shop-sort-select" className="filter-heading" style={{ display: 'block' }}>
              Sort By
            </label>
            <select
              id="shop-sort-select"
              className="filter-select"
              value={sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
            >
              <option value="featured">Featured &amp; Bestsellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>

          <div className="filter-block">
            <h2 className="filter-heading">Category</h2>
            <div className="filter-pills">
              <button
                type="button"
                className={`filter-pill ${category === 'all' ? 'active' : ''}`}
                onClick={() => updateFilter({ category: 'all' })}
              >
                <span>All Products</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  className={`filter-pill ${category === cat.slug ? 'active' : ''}`}
                  onClick={() => updateFilter({ category: cat.slug })}
                >
                  <span>{cat.name}</span>
                  <span style={{ fontSize: 12, opacity: 0.75 }}>{cat.product_count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h2 className="filter-heading">Origin</h2>
            <div className="filter-pills">
              {ORIGINS.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`filter-pill ${origin.toLowerCase() === o.toLowerCase() ? 'active' : ''}`}
                  onClick={() => updateFilter({ origin: o })}
                >
                  <span>{o}</span>
                </button>
              ))}
            </div>
          </div>

          {(category !== 'all' || origin !== 'All' || search || sort !== 'featured') && (
            <div className="filter-block">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ width: '100%' }}
                onClick={() => setSearchParams({})}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </aside>

        <div>
          <div className="shop-toolbar">
            <span style={{ color: 'var(--ink-500)', fontSize: 14 }}>
              Showing <strong>{data.items.length}</strong> of <strong>{data.total}</strong> results
              {search ? ` for "${search}"` : ''}
            </span>
          </div>

          {apiError ? (
            <div className="alert alert-error" style={{ padding: 24 }}>
              <strong>Backend API Unavailable:</strong> {apiError} Ensure FastAPI is running on port{' '}
              <code>8000</code> (run <code>.\start-app.ps1</code> or <code>uvicorn</code> in VS Code terminal),
              then click Retry.
              <div style={{ marginTop: 14 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={fetchProducts}>
                  <RefreshCw size={14} /> Retry Connection
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              Loading fresh botanicals...
            </div>
          ) : data.items.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', marginTop: 0 }}>No matching products</h2>
              <p style={{ color: 'var(--ink-500)' }}>
                Try clearing one of your filters or searching another spice keyword.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSearchParams({})}
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {data.total_pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 36 }}>
              {Array.from({ length: data.total_pages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-sm ${p === data.page ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => updateFilter({ page: p })}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
