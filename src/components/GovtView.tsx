import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bug,
  Cpu,
  ExternalLink,
  Landmark,
  MapPin,
  Rocket,
  Search,
  Shield,
  TrainFront,
  UserCheck,
} from 'lucide-react';
import {
  GOVT_PREDICTIONS,
  GOVT_PROGRAMS,
  type GovtSector,
} from '../data/govtPrograms';
import { formatIstTimestamp, type DailyRefreshSnapshot, type NewsItem } from '../lib/liveSignals';

interface GovtViewProps {
  snapshot: DailyRefreshSnapshot | null;
  onOpenNews: (item: NewsItem) => void;
  onSearchGlobal: (q: string) => void;
}

const SECTORS: Array<{ id: 'all' | GovtSector; label: string; icon: typeof Landmark }> = [
  { id: 'all', label: 'All Govt Programs', icon: Landmark },
  { id: 'railways', label: 'Railways', icon: TrainFront },
  { id: 'defence', label: 'Army / Defence', icon: Shield },
  { id: 'up_lucknow', label: 'UP & Lucknow', icon: MapPin },
  { id: 'ai_cyber', label: 'AI & Cyber', icon: Cpu },
  { id: 'space_science', label: 'Space & Biotech', icon: Rocket },
  { id: 'bounty', label: 'Bug Bounties & Open', icon: Bug },
];

const SECTOR_BADGE: Record<GovtSector, string> = {
  railways: 'badge-amber',
  defence: 'badge-coral',
  up_lucknow: 'badge-gold',
  ai_cyber: 'badge-blue',
  space_science: 'badge-teal',
  bounty: 'badge-muted',
};

const QUICK_SEARCHES = [
  'Indian Railways Startups for Railways problem statements',
  'iDEX DISC ADITI Army problem statements 2026 2027',
  'DRDO TDF open problem statements MSME',
  'StartInUP Uttar Pradesh grant Lucknow apply',
  'IndiaAI Innovation Challenge AIKosh prize',
  'MyGov InnovateIndia active prize challenge',
];

export function GovtView({ snapshot, onOpenNews, onSearchGlobal }: GovtViewProps) {
  const [sector, setSector] = useState<'all' | GovtSector>('all');
  const [individualOnly, setIndividualOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [liveFilter, setLiveFilter] = useState('');

  const liveCalls = snapshot?.govtOpportunities || [];
  const liveGovtPreds = useMemo(
    () => (snapshot?.autoForecasts || []).filter((f) => /govt|idex|railway|rdso|startinup|tdf/i.test(`${f.domain} ${f.prediction}`)),
    [snapshot],
  );

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVT_PROGRAMS.filter((p) => {
      if (sector !== 'all' && p.sector !== sector) return false;
      if (individualOnly && !p.individualEligible) return false;
      if (q && !`${p.title} ${p.ministry} ${p.whatTheyPayFor} ${p.payout} ${p.lucknowAngle || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sector, individualOnly, query]);

  const filteredLiveCalls = useMemo(() => {
    const q = liveFilter.trim().toLowerCase();
    if (!q) return liveCalls;
    return liveCalls.filter((c) => `${c.title} ${c.summary} ${c.source}`.toLowerCase().includes(q));
  }, [liveCalls, liveFilter]);

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">GOVERNMENT PAID INNOVATION · GRANTS · CHALLENGES · BUG BOUNTIES</div>
        <h1>Every program where Indian Railways, Army, UP &amp; Govt Ministries PAY you to fix problems</h1>
        <p className="hero-lead">
          Verified official grant-in-aid programs, open problem statements, startup seed schemes, and cyber bounties — refreshed <strong>every 4 hours (daily)</strong> via GitHub Actions with live opportunity feeds and next-cohort predictions.
        </p>
      </section>

      {/* Urgent Deadline Callout */}
      <div className="callout warn" style={{ marginBottom: '1.35rem', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', maxWidth: '72ch' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.18rem', color: 'var(--amber-warn)' }} />
          <div>
            <div className="callout-title">URGENT: iDEX Open Challenge (Army / Navy / Air Force) — Closes 31 Dec 2026 (rolls quarterly)</div>
            <div>
              Pays up to <strong>₹1.5 Crore grant (0% equity)</strong> to solve defence problems — and <strong>individual innovators can apply without a registered company</strong>. Right behind it: <strong>Startups for Railways (₹1.5 Cr, RDSO Lucknow HQ)</strong> and <strong>CSIC 2.0 (launched 15 Dec 2026)</strong>.
            </div>
          </div>
        </div>
        <a href="https://idex.gov.in/" target="_blank" rel="noreferrer" className="oracle-submit" style={{ textDecoration: 'none', padding: '0.48rem 0.9rem', fontSize: '0.8rem' }}>
          Open iDEX Portal <ExternalLink size={12} />
        </a>
      </div>

      {/* Headline Funding KPIs */}
      <div className="kpi-grid" style={{ marginBottom: '1.35rem' }}>
        <div className="kpi-card">
          <div className="kpi-label"><TrainFront size={14} color="var(--gold)" /> Railways Grant</div>
          <div className="kpi-value">₹1.5 Cr</div>
          <div className="kpi-sub">50% grant · You keep 100% IPR · RDSO Lucknow</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Shield size={14} color="var(--coral)" /> Army / DRDO TDF</div>
          <div className="kpi-value">₹1.5–50 Cr</div>
          <div className="kpi-sub">iDEX ₹1.5Cr · ADITI ₹25Cr · DRDO TDF ₹50Cr</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><MapPin size={14} color="var(--teal)" /> UP StartInUP (LKO)</div>
          <div className="kpi-value">₹20k/mo+</div>
          <div className="kpi-sub">₹10L prototype + ₹15L seed (+50% bonus)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Award size={14} color="var(--blue)" /> Live Calls Tracked</div>
          <div className="kpi-value">{liveCalls.length}</div>
          <div className="kpi-sub">{snapshot ? `Refreshed ${formatIstTimestamp(snapshot.updatedAt)}` : 'Every 4 hours'}</div>
        </div>
      </div>

      {/* Quick Live Lookups */}
      <section className="section" style={{ marginBottom: '1.2rem' }}>
        <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.45rem' }}>
          ONE-CLICK LIVE SEARCH ACROSS GOOGLE, NEWS &amp; PORTALS
        </div>
        <div className="filter-row">
          {QUICK_SEARCHES.map((s) => (
            <button key={s} className="pill-btn" onClick={() => onSearchGlobal(s)}>
              <Search size={11} style={{ verticalAlign: '-1px', marginRight: '0.28rem' }} /> {s}
            </button>
          ))}
        </div>
      </section>

      {/* Official Paid Programs Directory */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Official Programs That Pay You ({filteredPrograms.length} shown)</h2>
            <p className="section-desc">Curated, verified Ministry of Railways, MoD/Army/DRDO, UP StartInUP, MeitY, IndiaAI, ISRO &amp; Bug Bounty schemes.</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.65rem', marginBottom: '1rem', alignItems: 'center' }}>
          <div className="filter-row">
            {SECTORS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  className={`pill-btn ${sector === s.id ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}
                  onClick={() => setSector(s.id)}
                >
                  <Icon size={12} /> {s.label}
                </button>
              );
            })}
            <button
              className={`seg-btn ${individualOnly ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}
              onClick={() => setIndividualOnly((v) => !v)}
            >
              <UserCheck size={13} /> Individual OK (No Company)
            </button>
          </div>
          <input
            type="search"
            className="ctrl-input"
            placeholder="Search grant, Railways, iDEX..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ minWidth: '210px' }}
          />
        </div>

        <div className="grid-2">
          {filteredPrograms.map((p) => (
            <article
              key={p.id}
              className="card"
              style={{ borderColor: p.status === 'URGENT' ? 'rgba(224, 109, 83, 0.55)' : p.status === 'JUST LAUNCHED' ? 'rgba(47, 168, 155, 0.5)' : undefined }}
            >
              <div className="card-meta">
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <span className={`badge ${p.status === 'URGENT' ? 'badge-coral' : p.status === 'JUST LAUNCHED' ? 'badge-teal' : p.status === 'OPEN / ROLLING' ? 'badge-blue' : 'badge-muted'}`}>
                    {p.status}
                  </span>
                  <span className={`badge ${SECTOR_BADGE[p.sector]}`}>{p.sector.replace('_', ' / ').toUpperCase()}</span>
                  {p.individualEligible && <span className="badge badge-gold">Individual OK</span>}
                </div>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{p.deadline}</span>
              </div>

              <h3 style={{ fontSize: '1rem', lineHeight: 1.35 }}>{p.title}</h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.ministry}</div>

              <div style={{ padding: '0.52rem 0.7rem', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--line)', fontSize: '0.84rem' }}>
                <strong style={{ color: 'var(--teal)' }}>Pays: {p.payout}</strong>
                <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: '0.12rem' }}>{p.equityTerms}</div>
              </div>

              <p style={{ fontSize: '0.84rem', color: 'var(--text-soft)', lineHeight: 1.48 }}>
                <strong>What they pay for:</strong> {p.whatTheyPayFor}
              </p>

              {p.lucknowAngle && (
                <div style={{ fontSize: '0.79rem', color: 'var(--gold-ink)' }}>
                  <MapPin size={12} style={{ verticalAlign: '-2px', marginRight: '0.25rem' }} />
                  <strong>Lucknow advantage:</strong> {p.lucknowAngle}
                </div>
              )}

              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.8rem', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                {p.steps.map((st, idx) => <li key={idx}>{st}</li>)}
              </ul>

              <div className="card-meta" style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--line)', gap: '0.45rem', flexWrap: 'wrap' }}>
                <a href={p.portalUrl} target="_blank" rel="noreferrer" className="seg-btn active" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  Official Portal <ExternalLink size={11} />
                </a>
                <a href={p.sourceUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  Verified Info <ExternalLink size={11} />
                </a>
                <button type="button" className="seg-btn" onClick={() => onSearchGlobal(`${p.title} problem statements apply`)}>
                  Live Search
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Government Grant & Challenge Predictions */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Govt Grant &amp; Problem-Statement Predictions ({GOVT_PREDICTIONS.length + liveGovtPreds.length})</h2>
            <p className="section-desc">Forecasting upcoming Railways, Defence/iDEX, AI/Cyber, UP StartInUP &amp; Space cohorts so you can prepare before calls open.</p>
          </div>
        </div>
        <div className="grid-2">
          {GOVT_PREDICTIONS.map((gp) => (
            <article key={gp.id} className="card">
              <div className="card-meta">
                <span className={`badge ${SECTOR_BADGE[gp.sector]}`}>{gp.sector.replace('_', ' / ').toUpperCase()}</span>
                <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{gp.chancePct}% · {gp.window}</span>
              </div>
              <div className="prob-track" style={{ height: '6px' }}>
                <div className="prob-fill teal" style={{ width: `${gp.chancePct}%` }} />
              </div>
              <h3 style={{ fontSize: '0.94rem' }}>{gp.title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}><strong>Driver:</strong> {gp.driver}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-soft)', marginTop: 'auto', paddingTop: '0.4rem', borderTop: '1px solid var(--line)' }}>
                <strong style={{ color: 'var(--teal)' }}>Prep Move:</strong> {gp.action}
              </p>
            </article>
          ))}
          {liveGovtPreds.slice(0, 6).map((lp) => (
            <article key={lp.id} className="card">
              <div className="card-meta">
                <span className="badge badge-blue">LIVE 4H SIGNAL</span>
                <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{lp.chancePct}% · Due {lp.resolvesOn}</span>
              </div>
              <h3 style={{ fontSize: '0.92rem' }}>{lp.prediction}</h3>
              <p style={{ fontSize: '0.79rem', color: 'var(--muted)' }}>{lp.basis}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Daily Auto-Refreshed Live Government Calls & News */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Daily Live Govt Calls &amp; Tender News ({filteredLiveCalls.length} items)</h2>
            <p className="section-desc">Auto-refreshed every 4 hours from 4 dedicated Govt RSS streams (Railways/RDSO, Army/iDEX/DRDO, AI/Cyber/UP Grants, MyGov/Bug Bounties).</p>
          </div>
          <input
            type="search"
            className="ctrl-input"
            placeholder="Filter live calls..."
            value={liveFilter}
            onChange={(e) => setLiveFilter(e.target.value)}
            style={{ minWidth: '200px' }}
          />
        </div>

        <div className="grid-3">
          {filteredLiveCalls.map((item) => (
            <article key={item.id} className="card" style={{ cursor: 'pointer' }} onClick={() => onOpenNews(item)}>
              <div className="card-meta">
                <span className={`badge ${item.severity === 'high' ? 'badge-coral' : 'badge-blue'}`}>{item.source.replace('Govt · ', '')}</span>
                <span className="mono" style={{ fontSize: '0.68rem' }}>{item.pubDate ? item.pubDate.slice(0, 16) : 'Recent'}</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', lineHeight: 1.38 }}>{item.title}</h3>
              <div className="card-meta" style={{ marginTop: 'auto', paddingTop: '0.4rem', borderTop: '1px solid var(--line)', fontSize: '0.72rem' }}>
                <span style={{ color: 'var(--gold-ink)', fontWeight: 600 }}>Read more &amp; sources ↗</span>
              </div>
            </article>
          ))}
        </div>
        {filteredLiveCalls.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '1.4rem', color: 'var(--muted)' }}>
            No matching live govt feed items yet — try <strong>Live Search</strong> above.
          </div>
        )}
      </section>
    </div>
  );
}
