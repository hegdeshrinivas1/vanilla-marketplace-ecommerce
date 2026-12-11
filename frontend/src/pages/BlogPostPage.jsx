import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

export function BlogPostPage() {
  const { slug } = useParams();
  const { config } = useStore();
  const [post, setPost] = useState(null);

  useEffect(() => {
    api.getBlogPost(slug).then(setPost).catch(() => setPost(null));
  }, [slug]);

  if (!post) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <h1>Article Not Found</h1>
        <Link to="/blog" className="btn btn-primary">Back to Journal</Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead title={`${post.title} — ${config.store_name}`} description={post.excerpt} />
      <article className="container" style={{ maxWidth: 820, padding: '40px 0 80px' }}>
        <Link to="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-500)', marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Vanilla Journal
        </Link>
        <div style={{ color: 'var(--gold-600)', fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {post.category} • {post.published_at} • {post.read_time_minutes} min read
        </div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(30px, 4vw, 42px)', margin: '8px 0 14px', lineHeight: 1.2 }}>
          {post.title}
        </h1>
        <p style={{ color: 'var(--ink-500)', marginBottom: 26 }}>By {post.author}</p>

        <img
          src={post.cover_image}
          alt={post.cover_alt}
          style={{ width: '100%', borderRadius: 16, aspectRatio: '16 / 9', objectFit: 'cover', marginBottom: 30 }}
        />

        <div style={{ fontSize: 17, lineHeight: 1.8, color: 'var(--ink-700)', whiteSpace: 'pre-line' }}>
          {post.content}
        </div>
      </article>
    </>
  );
}
