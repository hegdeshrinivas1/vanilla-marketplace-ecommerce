import { useState } from 'react';
import { PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function B2BWholesalePage() {
  const { config, showToast } = useStore();
  const [form, setForm] = useState({
    company_name: '',
    contact_name: '',
    email: '',
    phone: '',
    product_interest: 'Grade A Vanilla Beans (Bulk)',
    estimated_monthly_qty: '5–15 kg',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await api.submitB2B(form);
      setSuccess('Bulk enquiry received! Our wholesale desk will respond with a COA and quote within 24 hours.');
      setForm({
        company_name: '',
        contact_name: '',
        email: '',
        phone: '',
        product_interest: 'Grade A Vanilla Beans (Bulk)',
        estimated_monthly_qty: '5–15 kg',
        message: '',
      });
      showToast('Wholesale quote request submitted!');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`B2B & Wholesale — ${config.store_name}`}
        description="Direct farm wholesale vanilla pods, pure extract liters, and bean paste tubs for gelaterias, hotels, bakeries, and food brands."
      />

      <section className="page-banner">
        <div className="container">
          <h1>B2B &amp; Wholesale Supply</h1>
          <p>
            Consistent single-origin vanilla beans, bulk extracts, and paste for bakeries,
            gelaterias, roasteries, and HORECA kitchens.
          </p>
        </div>
      </section>

      <div className="container section">
        <div className="trust-grid" style={{ marginBottom: 42 }}>
          <div className="card">
            <PackageCheck size={24} color="var(--green-800)" />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '10px 0 6px' }}>Custom Pack Sizes</h2>
            <p style={{ margin: 0, color: 'var(--ink-500)', fontSize: 14 }}>250g, 1kg, and 5kg vacuum-sealed pouches or 1L–5L food-grade carboys.</p>
          </div>
          <div className="card">
            <ShieldCheck size={24} color="var(--green-800)" />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '10px 0 6px' }}>Batch Lab Specs</h2>
            <p style={{ margin: 0, color: 'var(--ink-500)', fontSize: 14 }}>Moisture, vanillin %, and GST invoicing provided with every commercial dispatch.</p>
          </div>
          <div className="card">
            <Truck size={24} color="var(--green-800)" />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '10px 0 6px' }}>B2B Free Freight</h2>
            <p style={{ margin: 0, color: 'var(--ink-500)', fontSize: 14 }}>
              Free courier freight on commercial orders above ₹{config.b2b_free_shipping_threshold}. (Retail orders ship free above ₹{config.free_shipping_threshold}.)
            </p>
          </div>
          <div className="card">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '0 0 6px' }}>Direct Trade Desk</h2>
            <p style={{ margin: '0 0 10px', color: 'var(--ink-500)', fontSize: 14 }}>
              Email <a href={`mailto:${config.b2b_email}`} style={{ color: 'var(--green-800)', fontWeight: 700 }}>{config.b2b_email}</a>
            </p>
            <span style={{ fontSize: 13, color: 'var(--green-800)', fontWeight: 700 }}>
              Submit bulk requirements below
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card form-grid" style={{ maxWidth: 780, marginInline: 'auto' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0 }}>Request a Commercial Quote</h2>
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="b2b-company">Company / Bakery Name</label>
              <input id="b2b-company" className="form-control" required value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
            </div>
            <div>
              <label className="form-label" htmlFor="b2b-contact">Contact Person</label>
              <input id="b2b-contact" className="form-control" required value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
            </div>
          </div>

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="b2b-email">Business Email</label>
              <input id="b2b-email" type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="form-label" htmlFor="b2b-phone">Contact Phone</label>
              <input id="b2b-phone" className="form-control" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>

          <div className="form-row-2">
            <div>
              <label className="form-label" htmlFor="b2b-prod">Primary Product Interest</label>
              <select id="b2b-prod" className="form-control" value={form.product_interest} onChange={(e) => setForm({ ...form, product_interest: e.target.value })}>
                <option>Grade A Vanilla Beans (Bulk)</option>
                <option>Grade B Extract-Grade Vanilla Beans</option>
                <option>Pure Bourbon Vanilla Extract (1L / 5L)</option>
                <option>Vanilla Bean Paste (1kg / 5kg)</option>
                <option>Pure Ground Vanilla Powder</option>
                <option>Ceylon Cinnamon &amp; Spice Extracts</option>
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="b2b-qty">Estimated Monthly Quantity</label>
              <input id="b2b-qty" className="form-control" required value={form.estimated_monthly_qty} onChange={(e) => setForm({ ...form, estimated_monthly_qty: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="b2b-msg">Additional Requirements (Moisture %, Packaging, Delivery City)</label>
            <textarea id="b2b-msg" rows={4} className="form-control" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy} style={{ justifySelf: 'start' }}>
            {busy ? 'Submitting...' : 'Submit Wholesale Enquiry'}
          </button>
        </form>
      </div>
    </>
  );
}
