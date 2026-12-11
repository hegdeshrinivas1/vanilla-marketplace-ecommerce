const SESSION_STORAGE_KEY = 'vv_cart_session_id';
const TOKEN_STORAGE_KEY = 'vv_auth_token';
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getCartSessionId() {
  let sessionId = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId = `vv-${crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    'x-cart-session': getCartSessionId(),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const targetUrl = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const response = await fetch(targetUrl, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((e) => e.msg).join(', ')
      : data.detail ||
        (response.status >= 500
          ? API_BASE_URL
            ? 'Cannot reach storefront API server.'
            : 'Cannot reach FastAPI backend on port 8000.'
          : 'Something went wrong. Please try again.');
    throw new Error(detail);
  }
  return data;
}

export const api = {
  getStoreConfig: () => request('/api/store/config'),

  getCategories: () => request('/api/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    });
    const queryStr = qs.toString();
    return request(`/api/products${queryStr ? `?${queryStr}` : ''}`);
  },
  getProductBySlug: (slug) => request(`/api/products/${encodeURIComponent(slug)}`),
  submitReview: (slug, payload) =>
    request(`/api/products/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCart: (coupon) =>
    request(`/api/cart${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ''}`),
  addToCart: (productId, quantity = 1) =>
    request('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    }),
  updateCartItem: (itemId, quantity) =>
    request(`/api/cart/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }),
  removeCartItem: (itemId) =>
    request(`/api/cart/items/${itemId}`, {
      method: 'DELETE',
    }),

  placeOrder: (payload) =>
    request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => request('/api/orders/mine'),
  trackOrder: (orderNumber, email) =>
    request(`/api/orders/track/${encodeURIComponent(orderNumber)}?email=${encodeURIComponent(email)}`),

  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/api/auth/me'),

  getBlogPosts: (category) =>
    request(`/api/blog${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`),
  getBlogPost: (slug) => request(`/api/blog/${encodeURIComponent(slug)}`),
  getRecipes: (category) =>
    request(`/api/recipes${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`),
  getRecipeBySlug: (slug) => request(`/api/recipes/${encodeURIComponent(slug)}`),
  submitContact: (payload) =>
    request('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  subscribeNewsletter: (email) =>
    request('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  submitB2B: (payload) =>
    request('/api/b2b', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  askChatbot: (message) =>
    request('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  adminOverview: () => request('/api/admin/overview'),
  adminOrders: () => request('/api/admin/orders'),
  adminUpdateOrderStatus: (orderId, orderStatus) =>
    request(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ order_status: orderStatus }),
    }),
  adminCreateProduct: (payload) =>
    request('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (productId, payload) =>
    request(`/api/admin/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (productId) =>
    request(`/api/admin/products/${productId}`, {
      method: 'DELETE',
    }),
  adminMessages: () => request('/api/admin/messages'),
  adminB2B: () => request('/api/admin/b2b'),
  adminSubscribers: () => request('/api/admin/subscribers'),
};
