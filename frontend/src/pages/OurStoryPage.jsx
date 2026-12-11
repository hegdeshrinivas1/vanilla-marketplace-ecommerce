import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { VanillaProcessVideo } from '../components/VanillaProcessVideo';
import { useStore } from '../context/StoreContext';

export function OurStoryPage() {
  const { config } = useStore();
  return (
    <>
      <SeoHead
        title={`Our Story — ${config.store_name}`}
        description="From shaded agroforestry groves in the Western Ghats to modern kitchens — discover our farm-direct botanical project."
      />
      <section className="page-banner">
        <div className="container">
          <h1>Our Story</h1>
          <p>Rooted in the Western Ghats, guided by patient curing and direct grower partnerships.</p>
        </div>
      </section>

      <section className="section">
        <div className="container story-split">
          <div className="story-image-frame" style={{ aspectRatio: '1 / 1', maxWidth: 500, marginInline: 'auto' }}>
            <img
              src="/images/real-farm-vanilla-pods.jpg"
              alt="Fresh green vanilla pods growing naturally on a living farm vine"
            />
          </div>
          <div className="story-copy">
            <span className="section-kicker">Farm to Kitchen</span>
            <h2>Why Real Vanilla Cannot Be Rushed</h2>
            <p>
              More than 95% of vanilla flavoring sold globally is synthetic vanillin derived from
              petrochemical or wood-pulp byproducts. {config.store_name} celebrates honest,
              single-estate botanical vanilla and pure heritage spices nurtured by small forest
              growers and brought straight to modern kitchens.
            </p>
            <p>
              Every orchid flower is hand-pollinated at dawn, nurtured under native forest canopy,
              and sun-cured across four gentle months so its natural aroma remains unmistakably rich.
            </p>
            <Link to="/shop" className="btn btn-primary">Explore the Collection</Link>
          </div>
        </div>
      </section>

      <VanillaProcessVideo />
    </>
  );
}
