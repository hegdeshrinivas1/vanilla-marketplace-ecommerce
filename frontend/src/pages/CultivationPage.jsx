import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { VanillaProcessVideo } from '../components/VanillaProcessVideo';
import { useStore } from '../context/StoreContext';

const STEPS = [
  ['01', 'Shade Agroforestry', 'Orchid vines climb native beetle-nut and silver oak support trees under natural compost mulch.'],
  ['02', 'Dawn Hand-Pollination', 'Each flower opens for one morning only; skilled growers pollinate blooms delicately by hand between 6 AM and 11 AM.'],
  ['03', '9-Month Vine Maturation', 'Pods develop slowly on the vine until golden-yellow tips signal peak glucovanillin concentration.'],
  ['04', 'Traditional 120-Day Curing', 'Hot-water killing, cedar-box sweating, morning sun-drying on woven mats, and 90-day resting lock in over 200 aroma compounds.'],
];

export function CultivationPage() {
  const { config } = useStore();
  return (
    <>
      <SeoHead
        title={`Cultivation & Curing — ${config.store_name}`}
        description="Follow our four-stage traditional vanilla curing craft from green vine pods to glossy Grade A gourmet beans."
      />
      <section className="page-banner">
        <div className="container">
          <h1>From Vine to Vanilla</h1>
          <p>How green orchid pods become aromatic black gourmet vanilla over 13 patient months.</p>
        </div>
      </section>

      <section className="section">
        <div className="container story-split">
          <div className="story-image-frame">
            <img
              src="/images/sun-curing-mats.jpg"
              alt="Freshly cured dark vanilla pods spread across traditional outdoor sun-curing mats"
            />
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {STEPS.map(([num, title, desc]) => (
              <div key={num} className="card" style={{ padding: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--gold-600)', letterSpacing: '0.12em' }}>
                  STAGE {num}
                </div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, margin: '4px 0 6px' }}>{title}</h2>
                <p style={{ margin: 0, color: 'var(--ink-700)', fontSize: 14.5 }}>{desc}</p>
              </div>
            ))}
            <div>
              <Link to="/shop?category=vanilla-beans" className="btn btn-primary">
                Shop Freshly Cured Beans
              </Link>
            </div>
          </div>
        </div>
      </section>

      <VanillaProcessVideo />
    </>
  );
}
