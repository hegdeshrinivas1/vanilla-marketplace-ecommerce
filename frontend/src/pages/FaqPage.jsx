import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function FaqPage() {
  const { config } = useStore();
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    [
      'What is the difference between Indian and Madagascar Bourbon vanilla beans?',
      'Both belong to the Vanilla planifolia orchid family. Madagascar Bourbon pods offer rich creamy, chocolaty warmth ideal for ice creams and dark chocolate desserts, while Western Ghats Indian pods carry luminous floral, honey, and caramel notes.',
    ],
    [
      'How should I store whole vanilla beans at home?',
      'Keep pods wrapped in wax paper inside an airtight glass tube or jar in a cool, dark cupboard (never refrigerate, which promotes crystallization and hardens the pod). Stored properly, Grade A beans stay supple for 18–24 months.',
    ],
    [
      'What is your free shipping threshold?',
      `All retail orders of ₹${config.free_shipping_threshold} or more qualify for free Pan-India delivery. Orders below ₹${config.free_shipping_threshold} carry a flat ₹${config.standard_shipping_fee} shipping charge.`,
    ],
    [
      'Is GST included in displayed prices?',
      'Yes! Every product price across our storefront is inclusive of applicable GST with zero hidden fees at checkout.',
    ],
    [
      'Can I order bulk quantities for my cafe, bakery, or gelateria?',
      `Yes — visit our B2B / Wholesale page to request batch lab specifications and commercial quotes. Commercial bulk orders qualify for free freight above ₹${config.b2b_free_shipping_threshold}.`,
    ],
  ];

  return (
    <>
      <SeoHead title={`FAQ — ${config.store_name}`} description="Answers about vanilla storage, origin differences, shipping, and wholesale." />

      <section className="page-banner">
        <div className="container">
          <h1>Frequently Asked Questions</h1>
          <p>Everything you need to know about storing, baking with, and ordering pure vanilla.</p>
        </div>
      </section>

      <div className="container section" style={{ maxWidth: 820, display: 'grid', gap: 14 }}>
        {faqs.map(([q, a], idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={q} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '20px 24px',
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  cursor: 'pointer',
                  fontSize: 17,
                  fontWeight: 700,
                  fontFamily: 'var(--font-serif)',
                  color: 'var(--ink-900)',
                }}
              >
                <span>{q}</span>
                <ChevronDown
                  size={18}
                  style={{
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                    flexShrink: 0,
                  }}
                />
              </button>
              {isOpen && (
                <div style={{ padding: '0 24px 20px', color: 'var(--ink-700)', fontSize: 15 }}>
                  {a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
