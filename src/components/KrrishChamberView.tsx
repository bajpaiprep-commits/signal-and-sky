import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Lock, Activity, Radio, Sparkles } from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot } from '../lib/liveSignals';

interface KrrishChamberViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
}

type TruthTier = 'all' | 'locked' | 'physical' | 'signal' | 'cosmic';

interface VerifiedCall {
  id: string;
  tier: Exclude<TruthTier, 'all'>;
  horizon: '24h' | '7d' | '30d' | '1y';
  domain: string;
  date: string;
  prob: number;
  title: string;
  proof: string;
}

export function KrrishChamberView({ snapshot, ephemeris }: KrrishChamberViewProps) {
  const [tier, setTier] = useState<TruthTier>('all');
  const [clock, setClock] = useState(() => new Date());
  const [votes, setVotes] = useState<Record<string, 'true' | 'miss' | null>>(() => {
    try {
      return JSON.parse(localStorage.getItem('ss_krrish_votes') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ss_krrish_votes', JSON.stringify(votes));
    } catch {
      // ignore
    }
  }, [votes]);

  const lkoMin = snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.5;
  const lkoTemp = snapshot?.lucknowWeather?.tempC ?? 13.1;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 174;
  const lkoPm25 = snapshot?.lucknowAqi?.pm25 ?? 79.9;
  const maxKp = snapshot?.maxKp ?? 3.67;

  const calls: VerifiedCall[] = useMemo(
    () => [
      { id: 'L1', tier: 'locked', horizon: '24h', domain: 'Astronomy', date: '30 Dec 2026', prob: 100, title: 'Third Quarter Moon phase occurs on 30 Dec 2026', proof: 'Deterministic orbital mechanics (NASA SKYCAL & astronomy-engine).' },
      { id: 'L2', tier: 'locked', horizon: '24h', domain: 'India Law & Pricing', date: '31 Dec 2026', prob: 100, title: 'Belated/revised ITR AY 2026–27 filing window & Copilot Fusion 30% discount expire', proof: 'Statutory Income Tax India deadline & published vendor pricing.' },
      { id: 'L3', tier: 'locked', horizon: '7d', domain: 'Digital Rules', date: '1 Jan 2027', prob: 100, title: 'WhatsApp/Telegram SIM-binding, optional ≤₹500 bank SMS & TRAI 24h rebates begin', proof: 'Published DoT / RBI / TRAI rules effective 1 Jan 2027.' },
      { id: 'L4', tier: 'locked', horizon: '7d', domain: 'Astronomy', date: '31 Dec – 4 Jan', prob: 99, title: 'Moon near Venus & Spica (31 Dec–1 Jan); Quadrantid meteor peak (4 Jan)', proof: 'Deterministic orbital calendar (NASA / EarthSky).' },
      { id: 'L5', tier: 'locked', horizon: '30d', domain: 'India AI Policy', date: '31 Jan 2027', prob: 100, title: 'MeitY 26-question AI regulatory consultation closes', proof: 'Official MyGov InnovateIndia deadline.' },
      { id: 'L6', tier: 'locked', horizon: '30d', domain: 'Astronomy', date: '7 Jan & 21 Jan', prob: 100, title: 'New Moon resets lunar cycle (7 Jan); Full Supermoon peaks (21 Jan 2027)', proof: 'Deterministic ephemeris calculation.' },
      { id: 'P1', tier: 'physical', horizon: '24h', domain: 'Lucknow Weather', date: '31 Dec – 1 Jan', prob: 86, title: `Lucknow drops toward ~${lkoMin}°C low (${lkoTemp}°C now, dry 0% rain outlook)`, proof: 'Live Open-Meteo model (26.85°N, 80.95°E).' },
      { id: 'P2', tier: 'physical', horizon: '24h', domain: 'Lucknow Air Quality', date: '30–31 Dec 2026', prob: 84, title: `Lucknow air quality stays unhealthy (US AQI ~${lkoAqi}, PM2.5 ~${lkoPm25})`, proof: 'Cold inversion + weak winter winds via Open-Meteo AQI.' },
      { id: 'P3', tier: 'physical', horizon: '24h', domain: 'Space Weather', date: '30–31 Dec 2026', prob: 88, title: `Geomagnetic field stays storm-free below G1 (Kp ≤ ${maxKp.toFixed(2)} vs 5.0)`, proof: 'NOAA SWPC live 3-day planetary K-index forecast.' },
      { id: 'P4', tier: 'physical', horizon: '24h', domain: 'Earth / Seismic', date: '30 Dec 2026', prob: 86, title: 'At least one M5.0+ global earthquake recorded by USGS in the next 24h', proof: 'Historical USGS seismic base rate (~3–4 M5.0+ quakes/day).' },
      { id: 'S1', tier: 'signal', horizon: '7d', domain: 'Geopolitics / Cuba', date: '30 Dec – 6 Jan', prob: 76, title: 'UNSC clash & Havana flight disruptions continue without immediate full invasion', proof: 'Active UN emergency session, bipartisan US pushback & CARICOM mediation.' },
      { id: 'S2', tier: 'signal', horizon: '30d', domain: 'AI Industry', date: 'Jan 2027', prob: 82, title: 'Tighter model-weight security & multi-model failover accelerate post-Gemini breach', proof: 'Confirmed Reuters/CNBC Gemini breach + U.S. chip export bill.' },
      { id: 'S3', tier: 'signal', horizon: '7d', domain: 'For You / SaaS', date: '1–7 Jan 2027', prob: 78, title: 'Indian SME demand for SIM-binding & UPI ≤₹500 safety checks spikes around 1 Jan', proof: 'Live regulatory cutover driving Chatterdesk & Ledgermint leads.' },
      { id: 'S4', tier: 'signal', horizon: '1y', domain: '2027 AI Economy', date: '2027', prob: 80, title: 'Vertical domain AI copilots beat generic chatbots on audited SME revenue', proof: 'Enterprise shift to ROI-backed agents & MeitY compliance.' },
      { id: 'C1', tier: 'cosmic', horizon: '24h', domain: 'Lucknow Panchang', date: ephemeris.dateIso, prob: 99, title: `${ephemeris.panchang.paksha} ${ephemeris.panchang.tithiName} · ${ephemeris.panchang.nakshatra} (Abhijit ${ephemeris.panchang.abhijitMuhurta})`, proof: 'Computed live via Lahiri sidereal ephemeris (symbolic framing).' },
      { id: 'C2', tier: 'cosmic', horizon: '7d', domain: 'Western Aspects', date: '30 Dec – 7 Jan', prob: 99, title: ephemeris.aspects[0] ? `${ephemeris.aspects[0].planetA} ${ephemeris.aspects[0].aspectName} ${ephemeris.aspects[0].planetB} (${ephemeris.aspects[0].orb}° orb)` : 'Calm aspect field ahead of 7 Jan New Moon', proof: 'Exact geocentric angle computed client-side (symbolic framing).' },
    ],
    [lkoMin, lkoTemp, lkoAqi, lkoPm25, maxKp, ephemeris],
  );

  const visible = calls.filter((c) => tier === 'all' || c.tier === tier);
  const avgConf = visible.length ? Math.round(visible.reduce((s, c) => s + c.prob, 0) / visible.length) : 0;

  const scored = calls.filter((c) => votes[c.id] === 'true' || votes[c.id] === 'miss');
  const hits = scored.filter((c) => votes[c.id] === 'true').length;
  const brier = scored.length
    ? (scored.reduce((s, c) => s + (c.prob / 100 - (votes[c.id] === 'true' ? 1 : 0)) ** 2, 0) / scored.length).toFixed(3)
    : '—';

  const istClock = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(clock).toUpperCase();

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">CHRONOS CHAMBER · KRRISH-STYLE VERIFIED PREDICTOR</div>
        <h1>Holographic Future Chamber sorted by what is actually provably true</h1>
        <p className="hero-lead">
          Unlike movie magic, real truth comes from honesty: <strong>Locked (99–100%)</strong> orbital &amp; legal facts are separated from <strong>Physical (80–95%)</strong> live sensor models, <strong>Live Signal (60–85%)</strong> news calls, and <strong>Cosmic / Panchang</strong> timing.
        </p>
      </section>

      {/* Orbital Core + Truth Metrics */}
      <section className="section">
        <div className="krrish-shell">
          <div className="krrish-ring-box">
            <svg viewBox="0 0 360 360" className="krrish-svg" role="img" aria-label="Chronos orbital future scanner">
              <defs>
                <radialGradient id="kGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2fa89b" stopOpacity="0.30" />
                  <stop offset="65%" stopColor="#d9a441" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#2fa89b" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="kSweep" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2fa89b" stopOpacity="0" />
                  <stop offset="100%" stopColor="#2fa89b" stopOpacity="0.48" />
                </linearGradient>
              </defs>
              <circle cx="180" cy="180" r="158" fill="url(#kGlow)" />
              <g className="krrish-cw">
                <circle cx="180" cy="180" r="150" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="6 6" />
                <circle cx="180" cy="30" r="5" fill="#d9a441" />
                <circle cx="330" cy="180" r="4.5" fill="#2fa89b" />
                <circle cx="180" cy="330" r="5" fill="#5c9ad6" />
                <circle cx="30" cy="180" r="4.5" fill="#e06d53" />
              </g>
              <g className="krrish-ccw">
                <circle cx="180" cy="180" r="118" fill="none" stroke="#2fa89b" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="20 10 4 10" />
                <circle cx="263" cy="97" r="4" fill="#d9a441" />
                <circle cx="97" cy="263" r="4" fill="#5c9ad6" />
              </g>
              <g className="krrish-sweep">
                <path d="M180 180 L180 30 A150 150 0 0 1 255 50 Z" fill="url(#kSweep)" />
                <line x1="180" y1="180" x2="180" y2="30" stroke="#2fa89b" strokeWidth="1.6" strokeOpacity="0.78" />
              </g>
              <circle cx="180" cy="180" r="76" fill="var(--bg)" stroke="#2fa89b" strokeWidth="2" />
              <text x="180" y="158" textAnchor="middle" fill="var(--muted)" fontSize="12" fontFamily="var(--font-mono)">AVG TRUTH</text>
              <text x="180" y="193" textAnchor="middle" fill="var(--text)" fontSize="34" fontWeight="700">{avgConf}%</text>
              <text x="180" y="216" textAnchor="middle" fill="#2fa89b" fontSize="12" fontFamily="var(--font-mono)">{visible.length} CALLS</text>
            </svg>
          </div>

          <div className="krrish-side">
            <div className="card-meta">
              <span className="status-chip live">CHRONOS ONLINE · {istClock} IST</span>
              <span className="mono" style={{ color: 'var(--gold-ink)' }}>{ephemeris.city.label} Lock</span>
            </div>
            <h2 style={{ fontSize: '1.35rem' }}>Live Verification Scoreboard</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-soft)' }}>
              Click <strong>Came True</strong> or <strong>Missed</strong> on any card below as real dates arrive to calculate your transparent hit rate and Brier score locally.
            </p>
            <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginBottom: 0 }}>
              <div className="kpi-card">
                <div className="kpi-label">Verified</div>
                <div className="kpi-value">{scored.length}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Hit Rate</div>
                <div className="kpi-value" style={{ color: 'var(--teal)' }}>
                  {scored.length ? `${Math.round((hits / scored.length) * 100)}%` : '—'}
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Brier</div>
                <div className="kpi-value">{brier}</div>
              </div>
            </div>
            <div className="filter-row" style={{ marginTop: '0.4rem' }}>
              <button className={`pill-btn ${tier === 'all' ? 'active' : ''}`} onClick={() => setTier('all')}>All Tiers</button>
              <button className={`pill-btn ${tier === 'locked' ? 'active' : ''}`} onClick={() => setTier('locked')}>Locked 99–100%</button>
              <button className={`pill-btn ${tier === 'physical' ? 'active' : ''}`} onClick={() => setTier('physical')}>Physical 80–95%</button>
              <button className={`pill-btn ${tier === 'signal' ? 'active' : ''}`} onClick={() => setTier('signal')}>Live Signals</button>
              <button className={`pill-btn ${tier === 'cosmic' ? 'active' : ''}`} onClick={() => setTier('cosmic')}>Vedic / Cosmic</button>
              {scored.length > 0 && (
                <button className="seg-btn" onClick={() => setVotes({})} title="Reset local votes">
                  <RotateCcw size={12} style={{ verticalAlign: '-1px', marginRight: '0.25rem' }} /> Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Prediction Cards */}
      <section className="section">
        <div className="grid-2">
          {visible.map((c) => {
            const v = votes[c.id];
            const TierIcon = c.tier === 'locked' ? Lock : c.tier === 'physical' ? Activity : c.tier === 'signal' ? Radio : Sparkles;
            const badge =
              c.tier === 'locked' ? 'badge-teal' : c.tier === 'physical' ? 'badge-blue' : c.tier === 'signal' ? 'badge-amber' : 'badge-gold';
            return (
              <article className="card" key={c.id}>
                <div className="card-meta">
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className={`badge ${badge}`}><TierIcon size={11} /> {c.tier.toUpperCase()}</span>
                    <span>{c.domain}</span>
                  </div>
                  <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{c.prob}%</span>
                </div>
                <div className="prob-track" style={{ height: '6px' }}>
                  <div className={`prob-fill ${c.tier === 'locked' ? 'teal' : ''}`} style={{ width: `${c.prob}%` }} />
                </div>
                <h3 style={{ fontSize: '0.98rem' }}>{c.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}><strong>Proof basis:</strong> {c.proof}</p>
                <div className="card-meta" style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--line)' }}>
                  <span className="mono">{c.date}</span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      className={`seg-btn ${v === 'true' ? 'active' : ''}`}
                      onClick={() => setVotes((prev) => ({ ...prev, [c.id]: prev[c.id] === 'true' ? null : 'true' }))}
                    >
                      <CheckCircle2 size={12} style={{ verticalAlign: '-1px', marginRight: '0.2rem' }} /> True
                    </button>
                    <button
                      className={`seg-btn ${v === 'miss' ? 'active' : ''}`}
                      onClick={() => setVotes((prev) => ({ ...prev, [c.id]: prev[c.id] === 'miss' ? null : 'miss' }))}
                    >
                      <XCircle size={12} style={{ verticalAlign: '-1px', marginRight: '0.2rem' }} /> Missed
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
