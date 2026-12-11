import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { config, categories } = useStore();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="footer-brand">{config.store_legal_name}</h2>
            <p className="footer-desc">
              Living-farm vanilla orchids, sun-cured whole pods, and single-origin botanicals
              harvested under shaded rainforest canopies and cured in small batches.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Shop</h3>
            <ul className="footer-links">
              <li>
                <Link to="/shop">All Products</Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/shop?category=${cat.slug}`}>{cat.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Company</h3>
            <ul className="footer-links">
              <li><Link to="/our-story">Our Story</Link></li>
              <li><Link to="/cultivation">Cultivation &amp; Curing</Link></li>
              <li><Link to="/recipes">Ice Cream Recipes</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/b2b-wholesale">B2B / Wholesale</Link></li>
              <li><Link to="/contact-us">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Help &amp; Policies</h3>
            <ul className="footer-links">
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/shipping-policy">Shipping Policy</Link></li>
              <li><Link to="/refund-returns">Refund &amp; Returns</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-conditions">Terms &amp; Conditions</Link></li>
              <li><Link to="/my-account">My Account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Access &amp; Support</h3>
            <ul className="footer-links">
              <li>
                <a href={`mailto:${config.contact_email}`}>{config.contact_email}</a>
              </li>
              <li><Link to="/login">User Login</Link></li>
              <li><Link to="/admin-login">Admin Login</Link></li>
              <li><Link to="/my-account">Track Guest Order</Link></li>
              <li><Link to="/admin">Admin Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 {config.store_legal_name} &nbsp;|&nbsp; {config.project_note}
          </span>
          <span>Demo Payments: UPI &nbsp;|&nbsp; Cards &nbsp;|&nbsp; Net Banking &nbsp;|&nbsp; COD</span>
        </div>

        <div className="footer-credit-row">
          Built by Shrinivas Hegde
        </div>
      </div>
    </footer>
  );
}
