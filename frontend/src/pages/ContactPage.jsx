import { useState } from 'react';
import { Clock, Mail } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const { config, showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await api.submitContact(form);
      setSuccess('Thank you! Your message has been received and our team will reply within 1 business day.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Message sent!');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`Contact Us — ${config.store_name}`}
        description="Get in touch with Vanilla Marketplace regarding harvest batches, shipping, or wholesale botanical sourcing."
      />

      <section className="page-banner">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Questions about pod grades, recipes, shipping, or bulk sourcing? Send us a note online.</p>
        </div>
      </section>

      <div className="container section">
        <div className="story-split" style={{ alignItems: 'start', gap: 36 }}>
          <div style={{ display: 'grid', gap: 18 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 30, margin: 0 }}>Digital Support Desk</h2>
            <p style={{ color: 'var(--ink-700)', margin: 0 }}>
              Every retail order ships free across India above ₹{config.free_shipping_threshold}. Reach
              our online botanical desk directly by email or the form beside.
            </p>

            <div className="card" style={{ display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <Mail size={20} color="var(--green-800)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Email Support</strong>
                  <div>
                    <a href={`mailto:${config.contact_email}`} style={{ color: 'var(--green-800)', fontWeight: 700 }}>
                      {config.contact_email}
                    </a>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <Clock size={20} color="var(--green-800)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Response Window</strong>
                  <div style={{ color: 'var(--ink-700)', fontSize: 14.5 }}>Monday – Saturday, within 24 hours</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card form-grid" aria-label="Contact message form">
            <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Send Us a Message</h2>
            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-row-2">
              <div>
                <label className="form-label" htmlFor="cnt-name">Your Name</label>
                <input
                  id="cnt-name"
                  className="form-control"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label" htmlFor="cnt-email">Email Address</label>
                <input
                  id="cnt-email"
                  type="email"
                  className="form-control"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="cnt-subject">Subject</label>
              <input
                id="cnt-subject"
                className="form-control"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="cnt-msg">Message</label>
              <textarea
                id="cnt-msg"
                rows={4}
                className="form-control"
                required
                minLength={10}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
