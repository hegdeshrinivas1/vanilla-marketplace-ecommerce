import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChefHat, Clock, IceCream, RefreshCw, ShoppingBag, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

const RECIPE_CATEGORIES = ['All', 'Classic Gelato', 'No-Churn Ice Cream', 'Kulfi & Fusion', 'Chocolate & Spice'];

export function RecipesPage() {
  const { config, addToCart } = useStore();
  const [recipes, setRecipes] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});

  const loadRecipes = () => {
    setLoading(true);
    setApiError('');
    api
      .getRecipes(category)
      .then((res) => setRecipes(res))
      .catch((err) => setApiError(err.message || 'Unable to reach FastAPI backend at http://127.0.0.1:8000.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRecipes();
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveRecipe(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleIngredient = (slug, idx) => {
    const key = `${slug}:${idx}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <SeoHead
        title={`Artisanal Ice Creams & Recipes — ${config.store_name}`}
        description="Step-by-step vanilla bean ice cream, no-churn gelato, saffron kulfi, and dark cacao fudge recipes crafted with pure farm-grown botanicals."
      />

      <section className="page-banner">
        <div className="container">
          <h1>Ice Creams &amp; Frozen Dessert Recipes</h1>
          <p>
            Turn real vanilla pods, bean paste, saffron extract, and Ceylon cinnamon into
            gelateria-grade ice creams and kulfis at home.
          </p>
        </div>
      </section>

      <section className="container section">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32 }}>
          {RECIPE_CATEGORIES.map((cat) => (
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

        {apiError && (
          <div className="alert alert-error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong>Backend API Unavailable:</strong> {apiError} Make sure FastAPI is running on port <code>8000</code> (run <code>.\start-app.ps1</code> or <code>uvicorn</code>).
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadRecipes}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            Loading ice cream recipes...
          </div>
        ) : (
          <div className="product-grid">
            {recipes.map((recipe) => (
              <article key={recipe.id} className="product-card">
                <div className="product-img-wrap" style={{ aspectRatio: '16 / 10' }}>
                  <img src={recipe.image_url} alt={recipe.image_alt} />
                  <span className="badge-origin">{recipe.difficulty}</span>
                </div>
                <div className="product-body">
                  <div className="product-meta-row">
                    <span style={{ color: 'var(--gold-600)', fontWeight: 700 }}>{recipe.category}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {recipe.prep_time}
                    </span>
                  </div>

                  <h2 className="product-title" style={{ fontSize: 19 }}>
                    {recipe.title}
                  </h2>

                  <p style={{ color: 'var(--ink-700)', fontSize: 14, margin: '0 0 12px' }}>
                    {recipe.short_description}
                  </p>

                  <div style={{ fontSize: 12.5, color: 'var(--ink-500)', marginBottom: 14 }}>
                    <strong>Flavor:</strong> {recipe.flavor_notes}
                  </div>

                  {recipe.featured_product && (
                    <div
                      style={{
                        background: 'var(--cream-50)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: '10px 12px',
                        marginBottom: 14,
                        fontSize: 13,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--gold-600)', fontWeight: 700 }}>
                          Key Ingredient
                        </div>
                        <strong>{recipe.featured_product.name}</strong>
                      </div>
                      <strong style={{ color: 'var(--green-800)' }}>₹{recipe.featured_product.price_inr}</strong>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => setActiveRecipe(recipe)}
                    >
                      <IceCream size={15} /> View Full Recipe
                    </button>
                    {recipe.featured_product && (
                      <button
                        type="button"
                        className="btn btn-gold btn-sm"
                        onClick={() => addToCart(recipe.featured_product.id, 1, true)}
                        aria-label={`Add ${recipe.featured_product.name} to cart`}
                      >
                        <ShoppingBag size={14} /> Buy Kit
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activeRecipe && (
        <div
          className="recipe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeRecipe.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveRecipe(null);
          }}
        >
          <div className="recipe-modal">
            <div className="recipe-modal-header">
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold-600)' }}>
                  {activeRecipe.category} • {activeRecipe.difficulty}
                </span>
                <h2 style={{ fontFamily: 'var(--font-serif)', margin: '4px 0 0', fontSize: 24 }}>
                  {activeRecipe.title}
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close recipe"
                onClick={() => setActiveRecipe(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="recipe-modal-body">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13.5, color: 'var(--ink-700)', marginBottom: 20 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} color="var(--green-800)" /> Prep: <strong>{activeRecipe.prep_time}</strong>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <IceCream size={15} color="var(--green-800)" /> Set/Churn: <strong>{activeRecipe.churn_or_freeze_time}</strong>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Users size={15} color="var(--green-800)" /> Yield: <strong>{activeRecipe.servings}</strong>
                </span>
              </div>

              <div className="recipe-columns">
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', marginTop: 0 }}>Ingredients (Click to Check)</h3>
                  <ul className="recipe-checklist">
                    {activeRecipe.ingredients.map((item, idx) => {
                      const done = !!checkedItems[`${activeRecipe.slug}:${idx}`];
                      return (
                        <li key={idx}>
                          <button
                            type="button"
                            className={`recipe-check-btn ${done ? 'checked' : ''}`}
                            onClick={() => toggleIngredient(activeRecipe.slug, idx)}
                          >
                            <span className="recipe-checkbox">
                              {done && <Check size={12} />}
                            </span>
                            <span>{item}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {activeRecipe.featured_product && (
                    <div className="card" style={{ padding: 16, background: 'var(--green-50)', marginTop: 18 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--green-800)', marginBottom: 6 }}>
                        Shop Required Botanical
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={activeRecipe.featured_product.image_url}
                          alt={activeRecipe.featured_product.image_alt}
                          style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
                        />
                        <div style={{ flex: 1 }}>
                          <Link
                            to={`/product/${activeRecipe.featured_product.slug}`}
                            style={{ fontWeight: 700, fontSize: 14 }}
                            onClick={() => setActiveRecipe(null)}
                          >
                            {activeRecipe.featured_product.name}
                          </Link>
                          <div style={{ fontSize: 12.5, color: 'var(--ink-500)' }}>
                            {activeRecipe.featured_product.net_weight_label} • <strong>₹{activeRecipe.featured_product.price_inr}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => addToCart(activeRecipe.featured_product.id, 1, true)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', marginTop: 0 }}>Step-by-Step Method</h3>
                  <ol className="recipe-steps">
                    {activeRecipe.steps.map((step, idx) => (
                      <li key={idx}>
                        <span className="step-num">{idx + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="alert alert-success" style={{ marginTop: 18, marginBottom: 0, display: 'flex', gap: 10 }}>
                    <ChefHat size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Chef Tip:</strong> {activeRecipe.chef_tips}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
