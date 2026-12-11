import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Compass, IceCream, Leaf, RefreshCw, ShieldCheck, Sparkles, Sprout, Truck } from 'lucide-react';
import { api } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

const BOTANICAL_FORMS = [
  {
    key: 'vanilla-beans',
    label: 'Whole Cured Pods',
    headline: 'Aromatic Caviar Seeds Inside Supple Sun-Cured Pods',
    aroma: 'Rich Bourbon cream, warm caramelized fig, and subtle dark cacao undertones.',
    bestFor: 'Artisanal gelato bases, crème brûlée, steamed milk infusions, and home-brewed extracts.',
    ratio: '1 whole split pod ≈ 1 tbsp pure extract or 1 tbsp bean paste',
    image: '/images/vanilla-pods-orchid-slate.jpg',
    imageAlt: 'Cured dark vanilla pods with fresh vanilla orchid flower on natural slate',
  },
  {
    key: 'vanilla-extract',
    label: 'Cold-Percolated Extract',
    headline: 'Eight-Week Small-Batch Extraction Without Synthetic Vanillin',
    aroma: 'Clean floral vanilla lift with zero harsh alcohol bite or caramel coloring.',
    bestFor: 'Everyday sponge cakes, cookie doughs, buttercreams, and specialty coffee syrups.',
    ratio: '1 tsp pure cold extract ≈ 1/2 whole scraped pod',
    image: '/images/prod-vanilla-extract.jpg',
    imageAlt: 'Amber glass dropper bottle of cold-percolated pure vanilla extract',
  },
  {
    key: 'vanilla-paste',
    label: 'Seed-Rich Bean Paste',
    headline: 'Suspended Vanilla Bean Specks in Velvety Patisserie Density',
    aroma: 'Bright velvety custard bouquet with dense visual caviar seeds in every spoonful.',
    bestFor: 'Whipped mascarpone, panna cotta, French toast, and speckled glaze icings.',
    ratio: '1 tsp bean paste replaces 1 tsp extract or 1 pod 1:1',
    image: '/images/prod-vanilla-paste.jpg',
    imageAlt: 'Glass jar of velvety vanilla bean paste speckled with real vanilla seeds',
  },
  {
    key: 'vanilla-powder',
    label: 'Stone-Milled Powder',
    headline: '100% Dehydrated Whole Vanilla Pods — Zero Sugar or Alcohol',
    aroma: 'Toasty, deeply concentrated woody vanilla that stays bright under high oven heat.',
    bestFor: 'Dry spice rubs, meringues, macarons, protein smoothies, and espresso dusting.',
    ratio: '1/2 tsp pure ground powder ≈ 1 tsp liquid vanilla extract',
    image: '/images/prod-vanilla-powder.jpg',
    imageAlt: 'Ceramic bowl of stone-milled whole vanilla bean powder beside whole pods',
  },
];

export function HomePage() {
  const { config, categories, showToast } = useStore();
  const [bestsellers, setBestsellers] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [apiError, setApiError] = useState('');
  const [selectedForm, setSelectedForm] = useState('vanilla-beans');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [newsletterErr, setNewsletterErr] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  const loadHomeData = () => {
    setApiError('');
    api.getProducts({ bestseller: true, page_size: 6 })
      .then((res) => setBestsellers(res.items))
      .catch(() => setApiError('Cannot reach the FastAPI backend on port 8000.'));
    api.getRecipes()
      .then((res) => setRecipes(res.slice(0, 3)))
      .catch(() => {});
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterErr('');
    setNewsletterMsg('');
    if (!newsletterEmail.trim()) {
      setNewsletterErr('Please enter your email address.');
      return;
    }
    setSubmittingNews(true);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg(res.message);
      setNewsletterEmail('');
      showToast('Subscribed to field notes!');
    } catch (err) {
      setNewsletterErr(err.message);
    } finally {
      setSubmittingNews(false);
    }
  };

  const activeForm = BOTANICAL_FORMS.find((f) => f.key === selectedForm) || BOTANICAL_FORMS[0];

  return (
    <>
      <SeoHead
        title={`${config.store_name} — ${config.store_tagline}`}
        description="Explore farm-grown vanilla orchids, pure cold-percolated extracts, homemade vanilla ice cream recipes, Ceylon cinnamon, and organic botanicals."
      />

      {/* Natural Living-Farm Hero */}
      <section className="hero-section">
        <img
          src="/images/vanilla-orchid-bloom.jpg"
          alt="Fresh cream vanilla orchid blossoms blooming alongside green vanilla pods and lush foliage on the farm"
          className="hero-bg"
        />
        <div className="hero-scrim" />
        <div className="container hero-layout">
          <div className="hero-content">
            <span className="eyebrow">
              <Sprout size={14} /> Living Agroforestry • Farm-Direct Botanicals
            </span>
            <h1>Grown Under Forest Canopies. Harvested at Peak Aroma.</h1>
            <p>
              Sun-dappled vanilla vines climbing living shade trees, hand-pollinated at sunrise and
              slow-cured for clean, unmistakable culinary depth.
            </p>
            <div className="hero-cta-row">
              <Link to="/shop" className="btn btn-gold">
                Explore the Harvest <ArrowRight size={16} />
              </Link>
              <Link
                to="/recipes"
                className="btn btn-outline"
                style={{ borderColor: 'rgba(255,255,255,0.68)', color: '#ffffff' }}
              >
                <IceCream size={16} /> Ice Cream Recipes
              </Link>
            </div>
          </div>

          <aside className="hero-glass-card" aria-label="Harvest highlights">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-100)', fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              <Compass size={15} /> Origin Traceability Snapshot
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, lineHeight: 1.25 }}>
              Shade-Cultivated Planifolia &amp; True Ceylon Spice Lots
            </div>
            <div className="hero-stat-grid">
              <div className="hero-stat-tile">
                <strong>9 Months</strong>
                <span>Vine ripening before pick</span>
              </div>
              <div className="hero-stat-tile">
                <strong>120 Days</strong>
                <span>Natural sun curing</span>
              </div>
              <div className="hero-stat-tile">
                <strong>{categories.length || 9} Ranges</strong>
                <span>Curated botanical collections</span>
              </div>
              <div className="hero-stat-tile">
                <strong>₹{config.free_shipping_threshold}+</strong>
                <span>Free pan-India dispatch</span>
              </div>
            </div>
            <Link
              to="/shop?origin=India"
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.28)' }}
            >
              Browse Indian Single-Estate Lots →
            </Link>
          </aside>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="trust-strip" aria-label="Store guarantees">
        <div className="container trust-grid">
          <div className="trust-item">
            <span className="trust-icon"><Leaf size={20} /></span>
            <div>
              <h3>Zero Synthetic Vanillin</h3>
              <p>Pure botanical aroma compounds only</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><Award size={20} /></span>
            <div>
              <h3>Small-Batch Curing</h3>
              <p>Conditioned in cedar boxes for smooth sweetness</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><Truck size={20} /></span>
            <div>
              <h3>Transparent Shipping</h3>
              <p>Free delivery on orders ₹{config.free_shipping_threshold}+</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><ShieldCheck size={20} /></span>
            <div>
              <h3>GST-Inclusive Pricing</h3>
              <p>No surprise fees added at checkout</p>
            </div>
          </div>
        </div>
      </section>

      {apiError && (
        <div className="container" style={{ marginTop: 24 }}>
          <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <span>
              <strong>Backend API Offline:</strong> {apiError} Start FastAPI (<code>.\start-app.ps1</code> or <code>uvicorn</code>) to load categories and products.
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadHomeData}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        </div>
      )}

      {/* Shop by Category */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Botanical Pantry</span>
            <h2 className="section-title">Shop by Collection</h2>
            <p className="section-subtitle">
              From whole cured Grade A pods to cold-percolated extracts, ice cream starter kits,
              true Ceylon cinnamon, and single-origin cacao.
            </p>
          </div>

          <div className="category-grid">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/shop?category=${cat.slug}`}
                className="category-card"
              >
                <div className="category-img-wrap">
                  <img src={cat.image_url} alt={cat.name} decoding="async" />
                </div>
                <div className="category-card-body">
                  <h3>{cat.name}</h3>
                  <span className="category-count">
                    {cat.product_count} {cat.product_count === 1 ? 'Product' : 'Products'} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Creative Interactive Botanical Form & Pairing Explorer */}
      <section className="section section-cream">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">
              <Sparkles size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Interactive Kitchen Guide
            </span>
            <h2 className="section-title">Find Your Ideal Vanilla Form</h2>
            <p className="section-subtitle">
              Not sure whether a recipe calls for whole beans, extract, paste, or powder? Compare
              aroma, heat tolerance, and swap ratios below.
            </p>
          </div>

          <div className="pairing-shell">
            <div className="pairing-tabs" role="tablist" aria-label="Vanilla culinary forms">
              {BOTANICAL_FORMS.map((form) => (
                <button
                  key={form.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedForm === form.key}
                  className={`btn btn-sm ${selectedForm === form.key ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedForm(form.key)}
                >
                  {form.label}
                </button>
              ))}
            </div>

            <div className="pairing-grid">
              <div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, margin: '0 0 10px' }}>
                  {activeForm.headline}
                </h3>
                <div className="pairing-specs">
                  <div>
                    <strong style={{ color: 'var(--green-800)' }}>Aroma Profile:</strong>{' '}
                    <span style={{ color: 'var(--ink-700)' }}>{activeForm.aroma}</span>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--green-800)' }}>Best Culinary Fit:</strong>{' '}
                    <span style={{ color: 'var(--ink-700)' }}>{activeForm.bestFor}</span>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--gold-600)' }}>1:1 Swap Ratio:</strong>{' '}
                    <span style={{ color: 'var(--ink-900)', fontWeight: 700 }}>{activeForm.ratio}</span>
                  </div>
                </div>
                <Link to={`/shop?category=${activeForm.key}`} className="btn btn-primary">
                  Shop {activeForm.label} <ArrowRight size={16} />
                </Link>
              </div>

              <div className="story-image-frame" style={{ aspectRatio: '1 / 1', maxWidth: 380, marginInline: 'auto' }}>
                <img src={activeForm.image} alt={activeForm.imageAlt} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Most Ordered</span>
            <h2 className="section-title">Baker &amp; Gelato Maker Favorites</h2>
            <p className="section-subtitle">
              Small-batch cured pods, seed-rich pastes, and single-origin spices loved by home bakers and gelato makers.
            </p>
          </div>

          <div className="product-grid">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/shop" className="btn btn-outline">
              Browse Full Collection <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Ice Creams You Can Make Section */}
      {recipes.length > 0 && (
        <section className="section section-cream">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">
                <IceCream size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                Kitchen Creations
              </span>
              <h2 className="section-title">Ice Creams You Can Craft With Our Vanilla</h2>
              <p className="section-subtitle">
                Complete step-by-step custard, no-churn, kulfi, and gelato recipes paired directly
                with the exact pods, paste, and spices required.
              </p>
            </div>

            <div className="product-grid">
              {recipes.map((r) => (
                <article key={r.id} className="product-card">
                  <Link to="/recipes" className="product-img-wrap" style={{ aspectRatio: '16 / 10' }}>
                    <img src={r.image_url} alt={r.image_alt} />
                    <span className="badge-origin">{r.difficulty}</span>
                  </Link>
                  <div className="product-body">
                    <div className="product-meta-row">
                      <span style={{ color: 'var(--gold-600)', fontWeight: 700 }}>{r.category}</span>
                      <span>{r.prep_time}</span>
                    </div>
                    <Link to="/recipes" className="product-title">
                      {r.title}
                    </Link>
                    <p style={{ color: 'var(--ink-500)', fontSize: 13.5, margin: '0 0 14px' }}>
                      {r.short_description}
                    </p>
                    <Link to="/recipes" className="btn btn-primary btn-sm" style={{ marginTop: 'auto' }}>
                      View Full Recipe &amp; Ingredients →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Natural Outdoor Harvest Split */}
      <section className="section">
        <div className="container story-split">
          <div className="story-image-frame">
            <img
              src="/images/farm-green-pods.jpg"
              alt="Cluster of plump green vanilla pods maturing on the vine in natural agroforestry shade"
            />
          </div>
          <div className="story-copy">
            <span className="section-kicker">Eco-Agroforestry Harvest</span>
            <h2>Zero Monocrops. Pure Forest Biodiversity.</h2>
            <p>
              Our vanilla orchids twine upward along living shade trees surrounded by ferns, wild
              pepper vines, and nitrogen-fixing cover foliage — building healthier soil with every
              monsoon season.
            </p>
            <p>
              Once hand-picked ripe from the vine, pods move straight into small-batch sun curing
              and conditioning so natural vanillin crystals bloom organically.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
              <Link to="/cultivation" className="btn btn-primary">
                Explore Cultivation Stages
              </Link>
              <Link to="/b2b-wholesale" className="btn btn-outline">
                Wholesale Quotes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="section section-cream">
        <div className="container">
          <div className="newsletter-box">
            <div>
              <h2>Farm Field Notes &amp; Seasonal Drops</h2>
              <p>
                Join our harvest dispatch list for new single-estate arrivals, baking guides, and
                promo code <strong>VANILLA10</strong> (10% off orders ₹399+).
              </p>
            </div>
            <div>
              <form onSubmit={handleNewsletterSubmit} className="newsletter-input-group" noValidate>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-gold" disabled={submittingNews}>
                  {submittingNews ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
              {newsletterMsg && (
                <p style={{ marginTop: 10, color: '#d7f4df', fontWeight: 700, fontSize: 14 }}>
                  {newsletterMsg}
                </p>
              )}
              {newsletterErr && (
                <p style={{ marginTop: 10, color: '#ffd2d2', fontWeight: 700, fontSize: 14 }}>
                  {newsletterErr}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
