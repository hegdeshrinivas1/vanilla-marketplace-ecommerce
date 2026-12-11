import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Search, Shield, ShoppingBag, User, X } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';

export function Header() {
  const { config, cart, user, logout, setCartDrawerOpen } = useStore();
  const [companyOpen, setCompanyOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const companyDropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setCompanyOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!companyOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(event.target)) {
        setCompanyOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setCompanyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [companyOpen]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setSearchResults([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      api.getProducts({ search: trimmed, page_size: 6 })
        .then((res) => setSearchResults(res.items))
        .catch(() => setSearchResults([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm, searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <div className="top-bar">
        {config.certification_badge} &nbsp;|&nbsp; Free Shipping Above ₹{config.free_shipping_threshold}
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-mark" onClick={() => setMobileOpen(false)}>
            <span className="brand-title">{config.store_name}</span>
            <span className="brand-subtitle">{config.store_tagline}</span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/shop" className="nav-link">
              Shop
            </NavLink>
            <NavLink to="/recipes" className="nav-link">
              Ice Creams
            </NavLink>

            <div
              className="nav-dropdown"
              ref={companyDropdownRef}
            >
              <button
                type="button"
                className="nav-link nav-dropdown-trigger"
                aria-expanded={companyOpen}
                aria-haspopup="menu"
                onClick={() => setCompanyOpen((v) => !v)}
              >
                Company <ChevronDown size={14} />
              </button>
              {companyOpen && (
                <div className="nav-dropdown-menu" role="menu">
                  <Link to="/our-story" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    Our Story
                  </Link>
                  <Link to="/cultivation" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    Cultivation &amp; Curing
                  </Link>
                  <Link to="/blog" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    Vanilla Journal (Blog)
                  </Link>
                  <Link to="/b2b-wholesale" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    B2B &amp; Wholesale
                  </Link>
                  <Link to="/contact-us" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    Contact Us
                  </Link>
                  <Link to="/faq" className="nav-dropdown-item" onClick={() => setCompanyOpen(false)}>
                    FAQ
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/b2b-wholesale" className="nav-link">
              Wholesale
            </NavLink>
            <NavLink to="/contact-us" className="nav-link">
              Contact
            </NavLink>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search products"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={20} />
            </button>

            <div className="header-auth-pills">
              {user ? (
                <>
                  <Link
                    to={user.is_admin ? '/admin' : '/my-account'}
                    className={`auth-pill ${user.is_admin ? 'admin' : ''}`}
                    title={user.is_admin ? 'Open Admin Dashboard' : 'My Account'}
                  >
                    {user.is_admin ? <Shield size={14} /> : <User size={14} />}
                    <span>{user.is_admin ? 'Admin' : user.name.split(' ')[0]}</span>
                  </Link>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Sign out"
                    title="Sign Out"
                    onClick={logout}
                  >
                    <LogOut size={17} />
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="auth-pill">
                    <User size={14} />
                    <span>User Login</span>
                  </Link>
                  <Link to="/admin-login" className="auth-pill admin">
                    <Shield size={14} />
                    <span>Admin Login</span>
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label={`Shopping cart with ${cart.total_quantity} items`}
              onClick={() => setCartDrawerOpen(true)}
            >
              <ShoppingBag size={20} />
              {cart.total_quantity > 0 && (
                <span className="cart-badge" data-testid="header-cart-count">
                  {cart.total_quantity}
                </span>
              )}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="mobile-nav-panel" aria-label="Mobile navigation">
            <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)}>Shop All</Link>
            <Link to="/recipes" onClick={() => setMobileOpen(false)}>Ice Creams &amp; Recipes</Link>
            <Link to="/our-story" onClick={() => setMobileOpen(false)}>Our Story</Link>
            <Link to="/cultivation" onClick={() => setMobileOpen(false)}>Cultivation &amp; Curing</Link>
            <Link to="/blog" onClick={() => setMobileOpen(false)}>Blog</Link>
            <Link to="/b2b-wholesale" onClick={() => setMobileOpen(false)}>B2B / Wholesale</Link>
            <Link to="/contact-us" onClick={() => setMobileOpen(false)}>Contact Us</Link>
            <Link to="/faq" onClick={() => setMobileOpen(false)}>FAQ</Link>
            {user ? (
              <>
                <Link to="/my-account" onClick={() => setMobileOpen(false)}>My Account ({user.name})</Link>
                {user.is_admin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>Admin Dashboard</Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>User Login</Link>
                <Link to="/admin-login" onClick={() => setMobileOpen(false)}>Admin Login</Link>
              </>
            )}
          </nav>
        )}
      </header>

      {searchOpen && (
        <div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search store catalog"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="search-panel">
            <form onSubmit={handleSearchSubmit} className="search-input-row">
              <Search size={18} color="#6f6458" />
              <input
                type="search"
                autoFocus
                placeholder="Search vanilla beans, paste, Ceylon cinnamon, saffron..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <X size={18} />
              </button>
            </form>

            <div className="search-results-list">
              {searchTerm.trim() && searchResults.length === 0 && (
                <p style={{ color: 'var(--ink-500)', fontSize: 14, margin: '8px 4px' }}>
                  No products found matching &ldquo;{searchTerm}&rdquo;.
                </p>
              )}
              {searchResults.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className="search-result-item"
                  onClick={() => setSearchOpen(false)}
                >
                  <img src={p.image_url} alt={p.image_alt} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-500)' }}>
                      {p.category_name} • {p.net_weight_label}
                    </div>
                  </div>
                  <div style={{ fontWeight: 900, color: 'var(--green-800)' }}>
                    ₹{p.price_inr}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
