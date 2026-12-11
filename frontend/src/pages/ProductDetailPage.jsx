import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShoppingBag, Star, Truck } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { config, addToCart, showToast } = useStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('details');

  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revMsg, setRevMsg] = useState('');
  const [revErr, setRevErr] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  const loadProduct = () => {
    setLoading(true);
    api
      .getProductBySlug(slug)
      .then((res) => {
        setProduct(res);
        setQty(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProduct();
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep Schema.org JSON-LD 100% consistent with UI tax inclusivity
  useEffect(() => {
    if (!product) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'product-jsonld';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      description: product.short_description,
      image: window.location.origin + product.image_url,
      brand: { '@type': 'Brand', name: config.store_name },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.price_inr,
        valueAddedTaxIncluded: product.gst_included,
        availability:
          product.stock_qty > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.avg_rating,
        reviewCount: Math.max(1, product.review_count),
      },
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [product, config.store_name]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setRevMsg('');
    setRevErr('');
    setSubmittingRev(true);
    try {
      await api.submitReview(product.slug, {
        author_name: revName,
        rating: Number(revRating),
        title: revTitle,
        comment: revComment,
      });
      setRevName('');
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
      setRevMsg('Thank you! Your review is now live.');
      showToast('Review submitted!');
      loadProduct();
    } catch (err) {
      setRevErr(err.message);
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <h1>Product Not Found</h1>
        <p>We could not find that product in our current harvest.</p>
        <Link to="/shop" className="btn btn-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title={`${product.name} — ${config.store_name}`} description={product.short_description} />

      <div className="container" style={{ paddingTop: 32, paddingBottom: 80 }}>
        <Link
          to={`/shop?category=${product.category_slug}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-500)', fontSize: 14, marginBottom: 24 }}
        >
          <ArrowLeft size={16} /> Back to {product.category_name}
        </Link>

        <div className="story-split" style={{ alignItems: 'start', gap: 44 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', background: '#faf8f4' }}>
            <img
              src={product.image_url}
              alt={product.image_alt}
              style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <span
                style={{
                  background: 'var(--green-100)',
                  color: 'var(--green-900)',
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Origin: {product.origin}
              </span>
              <span
                style={{
                  background: 'var(--gold-100)',
                  color: 'var(--gold-600)',
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {product.grade}
              </span>
            </div>

            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(28px, 3.2vw, 38px)', margin: '0 0 10px' }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, fontSize: 14, color: 'var(--ink-500)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--gold-600)', fontWeight: 700 }}>
                <Star size={15} fill="currentColor" /> {product.avg_rating} ({product.review_count} reviews)
              </span>
              <span>SKU: {product.sku}</span>
              <span>Net: {product.net_weight_label}</span>
            </div>

            <div
              style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}
              aria-label={`Price ${product.price_inr} rupees${product.gst_included ? ', inclusive of GST' : ''}`}
            >
              <span style={{ fontSize: 30, fontWeight: 900, color: 'var(--green-800)' }}>
                ₹{product.price_inr}
              </span>
              {product.compare_at_price_inr && (
                <span style={{ fontSize: 18, color: 'var(--ink-500)', textDecoration: 'line-through' }}>
                  ₹{product.compare_at_price_inr}
                </span>
              )}
              {product.discount_percent > 0 && (
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--crimson-600)' }}>
                  Save {product.discount_percent}%
                </span>
              )}
              <span style={{ fontSize: 13, color: 'var(--ink-500)' }}>(incl. GST)</span>
            </div>

            <p style={{ fontSize: 16, color: 'var(--ink-700)', marginBottom: 22 }}>
              {product.short_description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 24 }}>
              <div className="qty-control" style={{ height: 44 }}>
                <button
                  type="button"
                  style={{ height: 42, width: 38 }}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span style={{ padding: '0 14px', fontSize: 15 }}>{qty}</span>
                <button
                  type="button"
                  style={{ height: 42, width: 38 }}
                  onClick={() => setQty((q) => Math.min(product.stock_qty, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={product.stock_qty === 0}
                onClick={() => addToCart(product.id, qty, true)}
              >
                <ShoppingBag size={16} /> Add to Cart
              </button>

              <button
                type="button"
                className="btn btn-gold"
                disabled={product.stock_qty === 0}
                onClick={async () => {
                  await addToCart(product.id, qty, false);
                  navigate('/checkout');
                }}
              >
                Buy Now
              </button>
            </div>

            <div className="card" style={{ padding: 16, background: 'var(--cream-50)', display: 'grid', gap: 8, fontSize: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="var(--green-800)" />
                <span>
                  {product.stock_qty > 0
                    ? `In stock (${product.stock_qty} packs freshly packed)`
                    : 'Currently out of stock'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Truck size={16} color="var(--green-800)" />
                <span>
                  Free Pan-India delivery on orders above ₹{config.free_shipping_threshold}
                </span>
              </div>
            </div>

            {/* Specification Tabs */}
            <div style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 10, marginBottom: 16 }}>
                {[
                  ['details', 'Description'],
                  ['usage', 'Culinary Usage'],
                  ['curing', 'Origin & Curing'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`btn btn-sm ${activeTab === key ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setActiveTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {activeTab === 'details' && <p style={{ color: 'var(--ink-700)' }}>{product.description}</p>}
              {activeTab === 'usage' && <p style={{ color: 'var(--ink-700)' }}>{product.usage_tips}</p>}
              {activeTab === 'curing' && <p style={{ color: 'var(--ink-700)' }}>{product.curing_notes}</p>}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section style={{ marginTop: 64 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 28, marginBottom: 20 }}>
            Customer Reviews ({product.reviews.length})
          </h2>

          <div className="story-split" style={{ alignItems: 'start', gap: 32 }}>
            <div style={{ display: 'grid', gap: 16 }}>
              {product.reviews.length === 0 ? (
                <div className="card">No reviews yet. Be the first to review this harvest!</div>
              ) : (
                product.reviews.map((rev) => (
                  <article key={rev.id} className="card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong>{rev.author_name}</strong>
                      <span style={{ color: 'var(--gold-600)', fontWeight: 700 }}>
                        {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                      </span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{rev.title}</h3>
                    <p style={{ margin: 0, color: 'var(--ink-700)', fontSize: 14.5 }}>{rev.comment}</p>
                  </article>
                ))
              )}
            </div>

            <form className="card form-grid" onSubmit={handleReviewSubmit}>
              <h3 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Write a Review</h3>
              {revMsg && <div className="alert alert-success">{revMsg}</div>}
              {revErr && <div className="alert alert-error">{revErr}</div>}

              <div>
                <label className="form-label" htmlFor="rev-name">Your Name</label>
                <input
                  id="rev-name"
                  className="form-control"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="rev-rating">Rating</label>
                <select
                  id="rev-rating"
                  className="form-control"
                  value={revRating}
                  onChange={(e) => setRevRating(e.target.value)}
                >
                  <option value={5}>5 Stars — Exceptional</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>

              <div>
                <label className="form-label" htmlFor="rev-title">Headline</label>
                <input
                  id="rev-title"
                  className="form-control"
                  required
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="rev-comment">Review</label>
                <textarea
                  id="rev-comment"
                  className="form-control"
                  rows={4}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submittingRev}>
                {submittingRev ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}
