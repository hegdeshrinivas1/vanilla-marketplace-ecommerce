import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function BlogPage() {
  const { config } = useStore();
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const loadPosts = () => {
    setLoading(true);
    setApiError('');
    api
      .getBlogPosts(category)
      .then(setPosts)
      .catch((err) => setApiError(err.message || 'Unable to connect to the FastAPI backend on port 8000.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <SeoHead
        title={`Vanilla Journal — ${config.store_name}`}
        description="Read agronomy notes, curing guides, and pastry comparisons from our vanilla growers and chefs."
      />
      <section className="page-banner">
        <div className="container">
          <h1>The Botanical Journal</h1>
          <p>Field notes from shade-grown farms, curing craftsmanship, and chef baking guides.</p>
        </div>
      </section>

      <section className="container section">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32 }}>
          {['All', 'Cultivation', 'Craftsmanship', 'Baking Guide', 'Origin Stories'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {apiError ? (
          <div className="alert alert-error" style={{ padding: 24 }}>
            <strong>Backend API Unavailable:</strong> {apiError} Make sure FastAPI is running on port{' '}
            <code>8000</code> (<code>.\start-app.ps1</code> or <code>uvicorn</code>), then click Retry.
            <div style={{ marginTop: 14 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={loadPosts}>
                <RefreshCw size={14} /> Retry Connection
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            Loading field notes...
          </div>
        ) : posts.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            No articles found in this category yet.
          </div>
        ) : (
          <div className="product-grid">
            {posts.map((post) => (
              <article key={post.id} className="product-card">
                <Link to={`/blog/${post.slug}`} className="product-img-wrap" style={{ aspectRatio: '16 / 10' }}>
                  <img src={post.cover_image} alt={post.cover_alt} />
                </Link>
                <div className="product-body">
                  <div className="product-meta-row">
                    <span style={{ color: 'var(--gold-600)', fontWeight: 700 }}>{post.category}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {post.read_time_minutes} min read
                    </span>
                  </div>
                  <Link to={`/blog/${post.slug}`} className="product-title">
                    {post.title}
                  </Link>
                  <p style={{ color: 'var(--ink-500)', fontSize: 14, margin: '0 0 16px' }}>
                    {post.excerpt}
                  </p>
                  <Link to={`/blog/${post.slug}`} className="btn btn-outline btn-sm" style={{ marginTop: 'auto' }}>
                    Read Article
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
