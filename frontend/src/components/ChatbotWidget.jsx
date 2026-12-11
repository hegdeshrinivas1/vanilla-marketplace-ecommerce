import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, MessageSquare, Send, ShoppingBag, Sparkles, X } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';

function renderFormattedText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ChatbotWidget() {
  const { config, addToCart } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: `Hi! I'm the **${config.store_name}** botanical assistant. Ask me for vanilla recommendations, kitchen swap ratios, promo codes, shipping rules, or order help.`,
      quick_replies: [
        'Show Madagascar beans',
        'Extract vs Paste?',
        'Any promo codes?',
        'Shipping policy',
      ],
      products: [],
      links: [],
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (text) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.askChatbot(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: res.reply,
          products: res.products || [],
          links: res.links || [],
          quick_replies: res.quick_replies || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'bot',
          text: err.message || 'Sorry, I could not reach the store assistant right now.',
          products: [],
          links: [{ label: 'Browse Shop', to: '/shop' }],
          quick_replies: ['Any promo codes?', 'Shipping policy'],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="chatbot-root">
      {open && (
        <section
          className="chatbot-window"
          role="dialog"
          aria-label="Vanilla Marketplace Assistant"
        >
          <header className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="chatbot-avatar">
                <Bot size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>
                  Botanical Assistant
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Sparkles size={11} /> Live Catalog &amp; Order Concierge
                </div>
              </div>
            </div>
            <button
              type="button"
              className="chatbot-close"
              aria-label="Close chatbot"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </header>

          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble-wrap ${msg.role === 'user' ? 'user' : 'bot'}`}
              >
                <div className={`chat-bubble ${msg.role === 'user' ? 'user' : 'bot'}`}>
                  {renderFormattedText(msg.text)}
                </div>

                {msg.products && msg.products.length > 0 && (
                  <div className="chat-products">
                    {msg.products.map((p) => (
                      <div key={p.id} className="chat-product-card">
                        <img src={p.image_url} alt={p.image_alt} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Link
                            to={`/product/${p.slug}`}
                            onClick={() => setOpen(false)}
                            className="chat-product-title"
                          >
                            {p.name}
                          </Link>
                          <div style={{ fontSize: 11.5, color: 'var(--ink-500)' }}>
                            {p.origin} • {p.net_weight_label}
                          </div>
                          <div style={{ fontWeight: 900, color: 'var(--green-800)', fontSize: 13 }}>
                            ₹{p.price_inr}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ padding: '6px 10px', fontSize: 12, flexShrink: 0 }}
                          onClick={() => addToCart(p.id, 1, false)}
                          aria-label={`Add ${p.name} to cart`}
                        >
                          <ShoppingBag size={13} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.links && msg.links.length > 0 && (
                  <div className="chat-chips">
                    {msg.links.map((lnk) => (
                      <Link
                        key={lnk.to + lnk.label}
                        to={lnk.to}
                        onClick={() => setOpen(false)}
                        className="chat-link-chip"
                      >
                        {lnk.label} →
                      </Link>
                    ))}
                  </div>
                )}

                {msg.quick_replies && msg.quick_replies.length > 0 && (
                  <div className="chat-chips">
                    {msg.quick_replies.map((qr) => (
                      <button
                        key={qr}
                        type="button"
                        className="chat-quick-chip"
                        onClick={() => sendMessage(qr)}
                      >
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat-bubble-wrap bot">
                <div className="chat-bubble bot" style={{ color: 'var(--ink-500)', fontStyle: 'italic' }}>
                  Checking fresh catalog...
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="chatbot-input-bar">
            <label htmlFor="chatbot-input" className="sr-only">
              Ask the botanical assistant
            </label>
            <input
              id="chatbot-input"
              type="text"
              placeholder="Ask about vanilla beans, coupons, shipping..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="chatbot-send"
              disabled={sending || !input.trim()}
              aria-label="Send chat message"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-launcher"
        aria-label={open ? 'Close botanical assistant' : 'Chat with Botanical Assistant'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={22} /> : <MessageSquare size={22} />}
        <span>{open ? 'Close' : 'Ask Assistant'}</span>
      </button>
    </div>
  );
}
