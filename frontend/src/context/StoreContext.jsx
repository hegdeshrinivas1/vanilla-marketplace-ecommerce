import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [config, setConfig] = useState({
    store_name: 'Vanilla Marketplace',
    store_legal_name: 'Vanilla Marketplace',
    store_tagline: 'Farm-Grown Vanilla & Botanicals',
    certification_badge: 'Farm-Grown Botanicals • Zero Synthetic Additives • Pan-India Dispatch',
    project_note: '100% Pure Botanicals • Direct Farm Harvest',
    free_shipping_threshold: 499,
    standard_shipping_fee: 60,
    b2b_free_shipping_threshold: 5000,
    gst_included: true,
    contact_email: 'hello@vanillamarketplace.in',
    b2b_email: 'wholesale@vanillamarketplace.in',
    social_links: {
      instagram: 'https://www.instagram.com/vanillamarketplace',
      facebook: 'https://www.facebook.com/vanillamarketplace',
      youtube: 'https://www.youtube.com/@vanillamarketplace',
    },
  });
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState({
    items: [],
    total_quantity: 0,
    subtotal_inr: 0,
    discount_inr: 0,
    coupon_code: null,
    coupon_description: null,
    shipping_inr: 0,
    free_shipping_threshold: 499,
    amount_to_free_shipping: 499,
    total_inr: 0,
  });
  const [activeCoupon, setActiveCoupon] = useState('');
  const [user, setUser] = useState(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshCart = useCallback(async (couponOverride) => {
    const code = couponOverride !== undefined ? couponOverride : activeCoupon;
    try {
      const data = await api.getCart(code || undefined);
      setCart(data);
    } catch {
      if (code) {
        setActiveCoupon('');
        const fallback = await api.getCart();
        setCart(fallback);
      }
    }
  }, [activeCoupon]);

  useEffect(() => {
    api.getStoreConfig().then(setConfig).catch(() => {});
    api.getCategories().then(setCategories).catch(() => {});
    refreshCart('');
    if (getStoredToken()) {
      api.getMe()
        .then(setUser)
        .catch(() => {
          setStoredToken('');
          setUser(null);
        });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addToCart = async (productId, quantity = 1, openDrawer = true) => {
    const updated = await api.addToCart(productId, quantity);
    setCart(updated);
    if (activeCoupon) {
      await refreshCart(activeCoupon);
    }
    showToast('Added to cart!');
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
  };

  const updateCartQty = async (itemId, quantity) => {
    const updated = await api.updateCartItem(itemId, quantity);
    setCart(updated);
    if (activeCoupon && updated.subtotal_inr > 0) {
      await refreshCart(activeCoupon);
    }
  };

  const removeCartItem = async (itemId) => {
    const updated = await api.removeCartItem(itemId);
    setCart(updated);
    if (activeCoupon && updated.subtotal_inr > 0) {
      await refreshCart(activeCoupon);
    } else if (updated.subtotal_inr === 0) {
      setActiveCoupon('');
    }
  };

  const applyCoupon = async (code) => {
    const clean = code.trim().toUpperCase();
    const updated = await api.getCart(clean);
    setActiveCoupon(clean);
    setCart(updated);
    showToast(`Coupon ${clean} applied!`);
    return updated;
  };

  const clearCoupon = async () => {
    setActiveCoupon('');
    const updated = await api.getCart();
    setCart(updated);
  };

  const loginSuccess = async (token, loggedInUser) => {
    setStoredToken(token);
    setUser(loggedInUser);
    await refreshCart(activeCoupon);
  };

  const logout = async () => {
    setStoredToken('');
    setUser(null);
    setActiveCoupon('');
    await refreshCart('');
    showToast('Signed out');
  };

  return (
    <StoreContext.Provider
      value={{
        config,
        categories,
        cart,
        activeCoupon,
        user,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQty,
        removeCartItem,
        applyCoupon,
        clearCoupon,
        refreshCart,
        loginSuccess,
        logout,
        showToast,
      }}
    >
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
