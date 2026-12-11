import { Link } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ProductCard({ product }) {
  const { addToCart } = useStore();
  const isIndia = product.origin.toLowerCase() === 'india';

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-img-wrap">
        <img
          src={product.image_url}
          alt={product.image_alt}
          decoding="async"
        />
        {product.discount_percent > 0 && (
          <span className="badge-discount">{product.discount_percent}% OFF</span>
        )}
        <span className={`badge-origin ${isIndia ? 'india' : ''}`}>
          {product.origin}
        </span>
      </Link>

      <div className="product-body">
        <div className="product-meta-row">
          <span>{product.category_name}</span>
          <span className="product-rating" aria-label={`Rated ${product.avg_rating} out of 5`}>
            <Star size={13} fill="currentColor" /> {product.avg_rating}
          </span>
        </div>

        <Link to={`/product/${product.slug}`} className="product-title">
          {product.name}
        </Link>

        <div className="product-weight">Net: {product.net_weight_label}</div>

        <div
          className="product-price-row"
          aria-label={`Price ${product.price_inr} rupees${product.gst_included ? ', inclusive of GST' : ''}`}
        >
          {product.compare_at_price_inr && (
            <span className="price-compare" aria-hidden="true">
              ₹{product.compare_at_price_inr}
            </span>
          )}
          <span className="price-current" aria-hidden="true">
            ₹{product.price_inr}
          </span>
          {product.gst_included && <span className="price-gst">(incl. GST)</span>}
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={product.stock_qty === 0}
          onClick={() => addToCart(product.id, 1, true)}
          style={{ width: '100%' }}
        >
          <ShoppingBag size={15} />
          {product.stock_qty === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
