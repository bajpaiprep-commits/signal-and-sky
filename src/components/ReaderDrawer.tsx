import { ExternalLink, Globe2, Search, X } from 'lucide-react';
import type { NewsItem } from '../lib/liveSignals';
import type { ReconDossier } from '../data/predictionLab';

export interface ReaderPayload {
  kind: 'news' | 'dossier' | 'prediction';
  title: string;
  badge?: string;
  meta?: string;
  paragraphs: string[];
  timeline?: Array<{ when: string; text: string }>;
  links: Array<{ label: string; url: string }>;
  googleQuery: string;
  relatedNews?: NewsItem[];
}

interface ReaderDrawerProps {
  payload: ReaderPayload | null;
  onClose: () => void;
  onSearch?: (query: string) => void;
}

export function ReaderDrawer({ payload, onClose, onSearch }: ReaderDrawerProps) {
  if (!payload) return null;

  const gUrl = `https://www.google.com/search?q=${encodeURIComponent(payload.googleQuery)}`;
  const gNewsUrl = `https://news.google.com/search?q=${encodeURIComponent(payload.googleQuery)}`;

  return (
    <div className="ss-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ss-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head">
          <div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.28rem' }}>
              {payload.badge && <span className="badge badge-gold">{payload.badge}</span>}
              {payload.meta && <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{payload.meta}</span>}
            </div>
            <h2 style={{ fontSize: '1.18rem', lineHeight: 1.3 }}>{payload.title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close reader">
            <X size={16} />
          </button>
        </div>

        <div className="ss-modal-body">
          {payload.paragraphs.map((p, i) => (
            <p key={i} style={{ fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.58 }}>
              {p}
            </p>
          ))}

          {payload.timeline && payload.timeline.length > 0 && (
            <div className="ss-modal-box">
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--gold-ink)', marginBottom: '0.45rem' }}>
                KEY TIMELINE &amp; CONTEXT
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {payload.timeline.map((t, i) => (
                  <div key={i} style={{ fontSize: '0.84rem', color: 'var(--text-soft)' }}>
                    <strong className="mono" style={{ color: 'var(--text)', marginRight: '0.4rem' }}>{t.when}:</strong>
                    {t.text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deep lookup action buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <a href={gUrl} target="_blank" rel="noreferrer" className="oracle-submit" style={{ textDecoration: 'none', padding: '0.46rem 0.85rem', fontSize: '0.8rem' }}>
              <Globe2 size={14} /> Search Google <ExternalLink size={12} />
            </a>
            <a href={gNewsUrl} target="_blank" rel="noreferrer" className="seg-btn active" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              Google News <ExternalLink size={12} />
            </a>
            {onSearch && (
              <button
                className="seg-btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                onClick={() => {
                  const q = payload.googleQuery;
                  onClose();
                  onSearch(q);
                }}
              >
                <Search size={13} /> Search All Feeds &amp; Wiki
              </button>
            )}
          </div>

          {payload.links.length > 0 && (
            <div className="ss-modal-box">
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--teal)', marginBottom: '0.45rem' }}>
                VERIFIED SOURCES &amp; FURTHER READING ({payload.links.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
                {payload.links.map((lk, i) => (
                  <a
                    key={i}
                    href={lk.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text)', padding: '0.35rem 0.45rem', borderRadius: '7px', background: 'var(--surface)' }}
                  >
                    <span>{lk.label}</span>
                    <ExternalLink size={13} color="var(--gold-ink)" style={{ flexShrink: 0 }} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {payload.relatedNews && payload.relatedNews.length > 0 && (
            <div className="ss-modal-box">
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--blue)', marginBottom: '0.45rem' }}>
                MATCHING LIVE ARTICLES IN FEED ({payload.relatedNews.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {payload.relatedNews.map((n) => (
                  <a
                    key={n.id}
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.83rem', color: 'var(--text-soft)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}
                  >
                    <span><strong style={{ color: 'var(--text)' }}>{n.source}:</strong> {n.title}</span>
                    <ExternalLink size={12} style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function dossierToReaderPayload(d: ReconDossier, allNews: NewsItem[]): ReaderPayload {
  const kw = d.id === 'cuba' ? /cuba|havana|unsc/i : d.id === 'gemini' ? /gemini|breach|export|nvidia|openai|chip/i : d.id === 'india' ? /upi|sim|trai|meity|rbi|jan/i : /lucknow|amausi|gomti|lda/i;
  return {
    kind: 'dossier',
    title: d.headline,
    badge: `3D RECON DOSSIER · ${d.id.toUpperCase()}`,
    meta: 'Deep brief + verified sources',
    paragraphs: d.overview,
    timeline: d.timeline,
    links: d.sources,
    googleQuery: d.googleQuery,
    relatedNews: allNews.filter((n) => kw.test(`${n.title} ${n.summary}`)).slice(0, 8),
  };
}

export function newsItemToReaderPayload(item: NewsItem, allNews: NewsItem[]): ReaderPayload {
  const words = item.title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !['with', 'that', 'this', 'from', 'have', 'says', 'news', 'over', 'after', 'into', 'will'].includes(w))
    .slice(0, 4);
  const related = allNews
    .filter((n) => n.id !== item.id && words.some((w) => n.title.toLowerCase().includes(w)))
    .slice(0, 6);
  return {
    kind: 'news',
    title: item.title,
    badge: `${item.severity.toUpperCase()} · ${item.regions[0] || item.bucket}`,
    meta: `${item.source}${item.pubDate ? ` · ${item.pubDate.slice(0, 22)}` : ''}`,
    paragraphs: [
      item.summary || 'Full summary not provided by the RSS feed — open the original publisher article or live Google News search below to read complete reporting.',
    ],
    links: [
      { label: `Open Original Article (${item.source})`, url: item.url },
      { label: `Find More Coverage on Google News`, url: `https://news.google.com/search?q=${encodeURIComponent(item.title)}` },
    ],
    googleQuery: item.title,
    relatedNews: related,
  };
}
