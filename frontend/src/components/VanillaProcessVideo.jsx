import { useState } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';

const DOCUMENTARIES = [
  {
    id: '3752x4PgpYE',
    label: 'Why Vanilla Is So Expensive (Business Insider)',
    title: 'Why Vanilla Is So Expensive — Business Insider',
    summary:
      'Follows vanilla growers through the one-day dawn hand-pollination window, nine months on the vine, hot-water scalding, sweating, sun-drying, and months of conditioning.',
    watchUrl: 'https://www.youtube.com/watch?v=3752x4PgpYE',
  },
  {
    id: 'h7f-gXlntvs',
    label: 'How Vanilla Beans Are Made (Madagascar Curing)',
    title: 'How are vanilla beans really made? The story of Madagascar Vanilla',
    summary:
      'A step-by-step look inside traditional Bourbon curing — showing green pod sorting, blanching, wool-blanket sweating, sun mats, and grading.',
    watchUrl: 'https://www.youtube.com/watch?v=h7f-gXlntvs',
  },
];

export function VanillaProcessVideo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = DOCUMENTARIES[activeIndex];

  return (
    <section className="section section-cream" aria-label="Documentary videos on vanilla processing">
      <div className="container" style={{ maxWidth: 960 }}>
        <div className="section-header" style={{ marginBottom: 28 }}>
          <span className="section-kicker">
            <PlayCircle size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Watch the Craft
          </span>
          <h2 className="section-title">How Real Vanilla Is Grown &amp; Processed</h2>
          <p className="section-subtitle">
            See every stage from hand-pollinating delicate single-day blooms to traditional curing,
            sun-drying, and grading.
          </p>
        </div>

        <div className="video-switcher" role="tablist" aria-label="Select vanilla processing video">
          {DOCUMENTARIES.map((doc, idx) => (
            <button
              key={doc.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              className={`btn btn-sm ${activeIndex === idx ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveIndex(idx)}
            >
              {doc.label}
            </button>
          ))}
        </div>

        <div className="video-card">
          <div className="video-aspect-box">
            <iframe
              key={current.id}
              src={`https://www.youtube-nocookie.com/embed/${current.id}?rel=0`}
              title={current.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
          <div className="video-meta-bar">
            <p style={{ margin: 0, fontSize: 14.5, color: 'var(--ink-700)', flex: 1 }}>
              {current.summary}
            </p>
            <a
              href={current.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
              style={{ flexShrink: 0 }}
            >
              Watch on YouTube <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
