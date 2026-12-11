import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function PolicyPage({ kind }) {
  const { config } = useStore();

  const policies = {
    shipping: {
      title: 'Shipping Policy',
      subtitle: 'Fast, aroma-sealed farm-direct dispatch across India.',
      sections: [
        [
          'Shipping Rates & Free Delivery Threshold',
          `All retail orders totaling ₹${config.free_shipping_threshold} or above qualify for FREE standard Pan-India shipping. Orders below ₹${config.free_shipping_threshold} incur a flat ₹${config.standard_shipping_fee} delivery fee.`,
        ],
        [
          'Dispatch & Transit Times',
          'Orders placed before 2:00 PM IST are packed and handed to our courier partner within 24 business hours. Metro cities receive delivery within 2–4 business days; rest of India within 4–7 business days.',
        ],
        [
          'Commercial B2B Freight',
          `Bulk wholesale shipments above ₹${config.b2b_free_shipping_threshold} ship free via surface or air cargo based on batch terms.`,
        ],
      ],
    },
    refund: {
      title: 'Refund & Returns Policy',
      subtitle: 'Simple resolution if any seal breaks or an item arrives damaged.',
      sections: [
        [
          'Damaged or Incorrect Items',
          `If a glass jar cracks in transit or you receive an incorrect item, email ${config.contact_email} within 48 hours of delivery with your order number and photos. We dispatch a free replacement or issue a 100% refund immediately.`,
        ],
        [
          'Food Safety & Unopened Packs',
          'Because vanilla and spices are perishable botanical food items, opened pouches or bottles cannot be returned unless defective.',
        ],
        [
          'Refund Timeline',
          'Approved refunds are credited back to your original UPI/card payment method within 5–7 business days.',
        ],
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'How Vanilla Marketplace handles your order and account information.',
      sections: [
        [
          'Information We Collect',
          'We collect only the name, email, phone, and shipping address required to process your cart, deliver your order, or respond to your contact/wholesale inquiries.',
        ],
        [
          'No Third-Party Data Selling',
          'We never sell or rent customer contact records. Newsletter subscribers may unsubscribe at any time by contacting our desk.',
        ],
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Guidelines governing orders, pricing, and use of our storefront.',
      sections: [
        [
          'Pricing & GST',
          'All listed INR prices are inclusive of applicable GST. Promotional coupon codes apply only when minimum order subtotal rules are satisfied.',
        ],
        [
          'Contact & Support',
          `For any support question, reach us at ${config.contact_email} or via our online Contact Us form.`,
        ],
      ],
    },
  };

  const doc = policies[kind];

  return (
    <>
      <SeoHead title={`${doc.title} — ${config.store_name}`} description={doc.subtitle} />
      <section className="page-banner">
        <div className="container">
          <h1>{doc.title}</h1>
          <p>{doc.subtitle}</p>
        </div>
      </section>

      <div className="container section" style={{ maxWidth: 820, display: 'grid', gap: 20 }}>
        {doc.sections.map(([heading, body]) => (
          <section key={heading} className="card">
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, margin: '0 0 8px' }}>{heading}</h2>
            <p style={{ margin: 0, color: 'var(--ink-700)', lineHeight: 1.75 }}>{body}</p>
          </section>
        ))}
      </div>
    </>
  );
}
