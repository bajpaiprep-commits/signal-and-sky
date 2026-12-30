import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Globe2, Search, Sparkles, X } from 'lucide-react';
import type { DailyRefreshSnapshot, NewsItem } from '../lib/liveSignals';
import { LAB_HORIZON_PREDICTIONS } from '../data/predictionLab';
import { GOVT_PROGRAMS } from '../data/govtPrograms';

interface SearchDrawerProps {
  open: boolean;
  initialQuery?: string;
  snapshot: DailyRefreshSnapshot | null;
  onClose: () => void;
  onOpenNews?: (item: NewsItem) => void;
}

interface WikiResult {
  title: string;
  extract: string;
  url: string;
}

interface LiveHnResult {
  id: string;
  title: string;
  url: string;
  points: number;
}

export function SearchDrawer({ open, initialQuery = '', snapshot, onClose, onOpenNews }: SearchDrawerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [liveLoading, setLiveLoading] = useState(false);
  const [wiki, setWiki] = useState<WikiResult | null>(null);
  const [hnLive, setHnLive] = useState<LiveHnResult[]>([]);
  const [liveSearchedFor, setLiveSearchedFor] = useState('');

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      if (initialQuery.trim()) {
        runLiveLookup(initialQuery.trim());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const runLiveLookup = async (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setLiveLoading(true);
    setLiveSearchedFor(clean);
    setWiki(null);
    setHnLive([]);

    try {
      const [wikiRes, hnRes] = await Promise.allSettled([
        fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean.replace(/\s+/g, '_'))}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(clean)}&tags=story&hitsPerPage=6`).then((r) => (r.ok ? r.json() : null)),
      ]);
      if (wikiRes.status === 'fulfilled' && wikiRes.value?.extract) {
        setWiki({
          title: String(wikiRes.value.title || clean),
          extract: String(wikiRes.value.extract),
          url: String(wikiRes.value.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(clean)}`),
        });
      }
      if (hnRes.status === 'fulfilled' && Array.isArray(hnRes.value?.hits)) {
        setHnLive(
          hnRes.value.hits
            .filter((h: { title?: string }) => h.title)
            .map((h: { objectID: string; title: string; url?: string; points?: number }) => ({
              id: String(h.objectID),
              title: String(h.title),
              url: String(h.url || `https://news.ycombinator.com/item?id=${h.objectID}`),
              points: Number(h.points || 0),
            })),
        );
      }
    } finally {
      setLiveLoading(false);
    }
  };

  const q = query.trim().toLowerCase();
  const localNews = useMemo(() => {
    const all = snapshot?.newsFeed || [];
    if (!q) return all.slice(0, 8);
    return all
      .filter((n) => `${n.title} ${n.summary} ${n.source} ${n.regions.join(' ')} ${n.lkoCategory || ''}`.toLowerCase().includes(q))
      .slice(0, 20);
  }, [snapshot, q]);

  const localPreds = useMemo(() => {
    const autos = (snapshot?.autoForecasts || []).map((a) => ({
      id: a.id,
      domain: a.domain,
      title: a.prediction,
      pct: a.chancePct,
      due: a.resolvesOn,
      url: a.sourceUrl,
    }));
    const labs = LAB_HORIZON_PREDICTIONS.map((l) => ({
      id: l.id,
      domain: `${l.domain} (${l.horizon})`,
      title: l.title,
      pct: Math.round((l.factors.science + l.factors.ml) / 2),
      due: l.targetWindow,
      url: l.sourceUrl,
    }));
    const merged = [...autos, ...labs];
    if (!q) return merged.slice(0, 6);
    return merged.filter((p) => `${p.domain} ${p.title}`.toLowerCase().includes(q)).slice(0, 12);
  }, [snapshot, q]);

  const matchedGovt = useMemo(() => {
    if (!q) return GOVT_PROGRAMS.slice(0, 4);
    return GOVT_PROGRAMS.filter((g) => `${g.title} ${g.ministry} ${g.sector} ${g.whatTheyPayFor} ${g.payout}`.toLowerCase().includes(q)).slice(0, 8);
  }, [q]);

  if (!open) return null;

  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(query.trim() || 'world news today')}`;
  const gNewsUrl = `https://news.google.com/search?q=${encodeURIComponent(query.trim() || 'Lucknow India world news')}`;
  const gScholarUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(query.trim() || 'AI forecasting')}`;

  return (
    <div className="ss-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ss-modal-sheet" style={{ maxWidth: '820px' }} onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Search size={18} color="var(--gold-ink)" />
            <h2 style={{ fontSize: '1.1rem' }}>Universal Search · Feeds, Predictions, Wikipedia &amp; Google</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close universal search">
            <X size={16} />
          </button>
        </div>

        <div className="ss-modal-body">
          <form
            style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
            onSubmit={(e) => {
              e.preventDefault();
              runLiveLookup(query);
            }}
          >
            <input
              autoFocus
              type="search"
              className="ctrl-input"
              style={{ flex: 1, minWidth: '220px', fontSize: '0.92rem', padding: '0.55rem 0.85rem' }}
              placeholder="Search anything: Gemini breach, Cuba, Lucknow tender, Quantum, RBI..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="oracle-submit">
              <Sparkles size={14} /> {liveLoading ? 'Looking up...' : 'Live Lookup'}
            </button>
          </form>

          {/* Direct Google / News / Scholar triggers */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <a href={googleUrl} target="_blank" rel="noreferrer" className="seg-btn active" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
              <Globe2 size={13} /> Search Google <ExternalLink size={11} />
            </a>
            <a href={gNewsUrl} target="_blank" rel="noreferrer" className="seg-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
              Google News <ExternalLink size={11} />
            </a>
            <a href={gScholarUrl} target="_blank" rel="noreferrer" className="seg-btn" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}>
              Google Scholar <ExternalLink size={11} />
            </a>
            {['Gemini code breach', 'US Cuba airstrike', 'Lucknow LDA tender', 'India SIM binding'].map((chip) => (
              <button
                key={chip}
                type="button"
                className="pill-btn"
                onClick={() => {
                  setQuery(chip);
                  runLiveLookup(chip);
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Live Wikipedia Answer */}
          {wiki && (
            <div className="ss-modal-box" style={{ borderColor: 'rgba(92, 154, 214, 0.45)' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--blue)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <BookOpen size={13} /> WIKIPEDIA LIVE SUMMARY
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.25rem' }}>{wiki.title}</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-soft)', lineHeight: 1.5 }}>{wiki.extract}</p>
              <a href={wiki.url} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                Read full Wikipedia article <ExternalLink size={11} />
              </a>
            </div>
          )}

          {/* Local Live News Matches */}
          <div className="ss-modal-box">
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--gold-ink)', marginBottom: '0.45rem' }}>
              LIVE NEWS FEED MATCHES ({localNews.length}{q ? ` for "${query}"` : ' latest'})
            </div>
            {localNews.length === 0 ? (
              <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                No local RSS match — use <strong>Search Google</strong> or <strong>Live Lookup</strong> above to search the open web.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem', maxHeight: '220px', overflowY: 'auto' }}>
                {localNews.map((n) => (
                  <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', padding: '0.32rem 0.45rem', borderRadius: '6px', background: 'var(--surface)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenNews?.(n);
                      }}
                      style={{ border: 0, background: 'transparent', color: 'var(--text)', textAlign: 'left', cursor: 'pointer', padding: 0, flex: 1 }}
                    >
                      <span className={`badge ${n.severity === 'high' ? 'badge-coral' : 'badge-muted'}`} style={{ marginRight: '0.35rem', fontSize: '0.65rem' }}>
                        {n.regions[0] || n.bucket}
                      </span>
                      {n.title}
                    </button>
                    <a href={n.url} target="_blank" rel="noreferrer" aria-label="Open original"><ExternalLink size={12} /></a>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Matching Official Government Paid Programs */}
          {matchedGovt.length > 0 && (
            <div className="ss-modal-box" style={{ borderColor: 'rgba(47, 168, 155, 0.42)' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--teal)', marginBottom: '0.45rem' }}>
                GOVERNMENT PROGRAMS THAT PAY YOU ({matchedGovt.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '150px', overflowY: 'auto' }}>
                {matchedGovt.map((g) => (
                  <a key={g.id} href={g.portalUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.83rem', color: 'var(--text)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span><strong>{g.title}</strong> — <span style={{ color: 'var(--teal)' }}>{g.payout}</span></span>
                    <ExternalLink size={12} style={{ flexShrink: 0 }} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Matching Predictions */}
          {localPreds.length > 0 && (
            <div className="ss-modal-box">
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--teal)', marginBottom: '0.45rem' }}>
                MATCHING PREDICTIONS ({localPreds.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '160px', overflowY: 'auto' }}>
                {localPreds.map((p) => (
                  <div key={p.id} style={{ fontSize: '0.83rem', color: 'var(--text-soft)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span><strong style={{ color: 'var(--text)' }}>{p.domain}:</strong> {p.title}</span>
                    <span className="mono" style={{ color: 'var(--gold-ink)', flexShrink: 0 }}>{p.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Hacker News Results */}
          {liveSearchedFor && hnLive.length > 0 && (
            <div className="ss-modal-box">
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--blue)', marginBottom: '0.45rem' }}>
                LIVE HACKER NEWS WEB RESULTS ({hnLive.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
                {hnLive.map((h) => (
                  <a key={h.id} href={h.url} target="_blank" rel="noreferrer" style={{ fontSize: '0.83rem', color: 'var(--text)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span>{h.title} <span className="mono" style={{ color: 'var(--muted)', fontSize: '0.74rem' }}>({h.points} pts)</span></span>
                    <ExternalLink size={12} style={{ flexShrink: 0 }} />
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
