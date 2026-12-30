import { useMemo, useState } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  Clock,
  Cpu,
  ExternalLink,
  GitBranch,
  ScanEye,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot } from '../lib/liveSignals';
import {
  BUTTERFLY_CHAINS,
  PRESET_SCENARIOS,
  buildFutureHorizons,
  computeOracleVectors,
  runFutureOracle,
  type HorizonId,
} from '../lib/futureOracle';

interface FutureOracleViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
}

const HORIZONS: Array<{ id: HorizonId; label: string; sub: string }> = [
  { id: '6h', label: '6 Hours', sub: 'Immediate' },
  { id: '24h', label: '24 Hours', sub: 'Tomorrow' },
  { id: '7d', label: '7 Days', sub: 'Near Term' },
  { id: '30d', label: '30 Days', sub: 'January' },
  { id: '1y', label: '1 Year', sub: '2027 Outlook' },
  { id: '5y', label: '5 Years', sub: '2031 Horizon' },
];

export function FutureOracleView({ snapshot, ephemeris }: FutureOracleViewProps) {
  const [input, setInput] = useState(PRESET_SCENARIOS[0]);
  const [activeQuery, setActiveQuery] = useState(PRESET_SCENARIOS[0]);
  const [horizon, setHorizon] = useState<HorizonId>('24h');
  const [scanning, setScanning] = useState(false);

  const vectors = useMemo(() => computeOracleVectors(snapshot, ephemeris), [snapshot, ephemeris]);
  const horizons = useMemo(() => buildFutureHorizons(snapshot, ephemeris), [snapshot, ephemeris]);
  const scenario = useMemo(() => runFutureOracle(activeQuery, snapshot, ephemeris), [activeQuery, snapshot, ephemeris]);

  const triggerScan = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setInput(clean);
    setScanning(true);
    setTimeout(() => {
      setActiveQuery(clean);
      setScanning(false);
    }, 320);
  };

  const riskBadgeClass =
    scenario.riskLevel === 'CRITICAL'
      ? 'badge-coral'
      : scenario.riskLevel === 'HIGH'
        ? 'badge-amber'
        : scenario.riskLevel === 'ELEVATED'
          ? 'badge-gold'
          : 'badge-teal';

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="eyebrow">FUTURE COMPUTER · KRRISH-INSPIRED SCENARIO ENGINE</div>
        <h1>Scan what’s coming next across 6 hours to 5 years</h1>
        <p className="hero-lead">
          Ask any future question below to cross-scan all <strong>{snapshot?.sourcesSummary?.total ?? 18} live global, India, Lucknow, AI, earthquake &amp; space feeds</strong> plus real-time planetary ephemeris into Base, Upside, and Risk probabilities.
          <span style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.84rem', color: 'var(--muted)' }}>
            Grounded transparently: deterministic sky/weather facts are separated from probabilistic scenario estimates and symbolic Panchang timing.
          </span>
        </p>
      </section>

      {/* Krrish-Style Future Console */}
      <section className="section">
        <div className="oracle-console">
          <form
            className="oracle-form"
            onSubmit={(e) => {
              e.preventDefault();
              triggerScan(input);
            }}
          >
            <ScanEye size={19} color="var(--gold-ink)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              className="oracle-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the Future Computer anything (e.g., Lucknow fog tomorrow, Cuba–US next week, AI breach impact...)"
              aria-label="Ask the Future Computer"
            />
            <button type="submit" className="oracle-submit">
              <Zap size={14} /> {scanning ? 'Scanning...' : 'Predict'}
            </button>
          </form>

          <div className="filter-row" style={{ marginTop: '0.7rem' }}>
            {PRESET_SCENARIOS.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`pill-btn ${activeQuery === preset ? 'active' : ''}`}
                onClick={() => triggerScan(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Synthesized Scenario Output */}
          <div className={`oracle-output ${scanning ? 'is-scanning' : ''}`}>
            <div className="card-meta" style={{ marginBottom: '0.6rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className={`badge ${riskBadgeClass}`}>RISK: {scenario.riskLevel}</span>
                <span className="badge badge-blue">{scenario.horizonLabel}</span>
              </div>
              <span className="mono" style={{ color: 'var(--gold-ink)' }}>
                Signal confidence {scenario.confidencePct}%
              </span>
            </div>

            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.9rem' }}>“{scenario.query}”</h2>

            <div className="grid-3">
              <div className="oracle-branch">
                <div className="card-meta">
                  <span className="badge badge-blue">Base Case</span>
                  <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{scenario.baseCase.pct}%</span>
                </div>
                <div className="prob-track" style={{ margin: '0.35rem 0 0.5rem' }}>
                  <div className="prob-fill" style={{ width: `${scenario.baseCase.pct}%` }} />
                </div>
                <h3 style={{ fontSize: '0.94rem', marginBottom: '0.3rem' }}>{scenario.baseCase.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{scenario.baseCase.detail}</p>
              </div>

              <div className="oracle-branch">
                <div className="card-meta">
                  <span className="badge badge-teal">Upside / Opportunity</span>
                  <span className="mono" style={{ color: 'var(--teal)', fontWeight: 700 }}>{scenario.upsideCase.pct}%</span>
                </div>
                <div className="prob-track" style={{ margin: '0.35rem 0 0.5rem' }}>
                  <div className="prob-fill teal" style={{ width: `${scenario.upsideCase.pct}%` }} />
                </div>
                <h3 style={{ fontSize: '0.94rem', marginBottom: '0.3rem' }}>{scenario.upsideCase.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{scenario.upsideCase.detail}</p>
              </div>

              <div className="oracle-branch">
                <div className="card-meta">
                  <span className="badge badge-coral">Tail / Risk Case</span>
                  <span className="mono" style={{ color: 'var(--coral)', fontWeight: 700 }}>{scenario.riskCase.pct}%</span>
                </div>
                <div className="prob-track" style={{ margin: '0.35rem 0 0.5rem' }}>
                  <div className="prob-fill coral" style={{ width: `${scenario.riskCase.pct}%` }} />
                </div>
                <h3 style={{ fontSize: '0.94rem', marginBottom: '0.3rem' }}>{scenario.riskCase.title}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{scenario.riskCase.detail}</p>
              </div>
            </div>

            <div className="grid-2" style={{ marginTop: '0.95rem' }}>
              <div className="callout good" style={{ padding: '0.75rem 0.95rem', fontSize: '0.83rem' }}>
                <Cpu size={16} style={{ flexShrink: 0, marginTop: '0.12rem', color: 'var(--teal)' }} />
                <div>
                  <div className="callout-title">Recommended Move For You</div>
                  <div>{scenario.actionForYou}</div>
                </div>
              </div>
              <div className="callout info" style={{ padding: '0.75rem 0.95rem', fontSize: '0.83rem' }}>
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: '0.12rem', color: 'var(--blue)' }} />
                <div>
                  <div className="callout-title">Cosmic &amp; Panchang Timing Layer ({ephemeris.city.label})</div>
                  <div>{scenario.cosmicNote}</div>
                </div>
              </div>
            </div>

            {scenario.matchedSignals.length > 0 && (
              <div style={{ marginTop: '0.95rem', paddingTop: '0.75rem', borderTop: '1px solid var(--line)' }}>
                <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.45rem' }}>
                  LIVE TRIGGER SIGNALS DETECTED ({scenario.matchedSignals.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {scenario.matchedSignals.map((sig) => (
                    <a
                      key={sig.id}
                      href={sig.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-soft)' }}
                    >
                      <span>
                        <span className={`badge ${sig.severity === 'high' ? 'badge-coral' : 'badge-muted'}`} style={{ marginRight: '0.4rem' }}>
                          {sig.source}
                        </span>
                        {sig.title}
                      </span>
                      <ExternalLink size={12} style={{ flexShrink: 0, marginTop: '0.25rem' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Time-Jump Horizon Scanner (6h → 5y) */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2><Clock size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Time-Jump Horizon Scanner ({horizons[horizon].length} predictions in {horizon.toUpperCase()})</h2>
            <p className="section-desc">Jump forward from the next 6 hours out to 5 years across Lucknow, India, Geopolitics, AI, Cyber, Astronomy &amp; Earth.</p>
          </div>
          <span className="badge badge-gold">
            {Object.values(horizons).reduce((s, arr) => s + arr.length, 0)} total horizon calls
          </span>
        </div>

        <div className="horizon-strip">
          {HORIZONS.map((h) => (
            <button
              key={h.id}
              className={`horizon-btn ${horizon === h.id ? 'active' : ''}`}
              onClick={() => setHorizon(h.id)}
            >
              <span className="horizon-label">{h.label}</span>
              <span className="horizon-sub">{h.sub} · {horizons[h.id].length}</span>
            </button>
          ))}
        </div>

        <div className="grid-2">
          {horizons[horizon].map((p, idx) => (
            <article className="card" key={idx}>
              <div className="card-meta">
                <span className={`badge badge-${p.tone}`}>{p.domain}</span>
                <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{p.chancePct}%</span>
              </div>
              <div className="prob-track" style={{ height: '6px' }}>
                <div className="prob-fill" style={{ width: `${p.chancePct}%` }} />
              </div>
              <h3 style={{ fontSize: '0.98rem' }}>{p.call}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}><strong>Driver:</strong> {p.driver}</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)', marginTop: 'auto', paddingTop: '0.45rem', borderTop: '1px solid var(--line)' }}>
                <strong style={{ color: 'var(--text)' }}>Action:</strong> {p.action}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 6-Vector Future Radar */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Live 6-Vector Pressure &amp; Momentum Radar</h2>
            <p className="section-desc">Real-time intensity scores computed directly from your 18 live feeds, Open-Meteo, USGS, and NOAA.</p>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div className="chart-box">
            <div style={{ width: '100%', height: '290px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={vectors} outerRadius="72%">
                  <PolarGrid stroke="var(--line-strong)" />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: 'var(--text-soft)', fontSize: 11.5 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: 'var(--muted)', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--line-strong)',
                      borderRadius: '10px',
                      fontSize: '0.8rem',
                      color: 'var(--text)',
                    }}
                  />
                  <Radar name="Intensity" dataKey="score" stroke="#d9a441" fill="#d9a441" fillOpacity={0.28} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ gap: '0.75rem' }}>
            {vectors.map((v) => (
              <div key={v.axis}>
                <div className="card-meta" style={{ marginBottom: '0.25rem' }}>
                  <strong style={{ color: 'var(--text)', fontSize: '0.86rem' }}>{v.axis}</strong>
                  <span className="mono" style={{ color: v.score >= 75 ? 'var(--coral)' : 'var(--gold-ink)' }}>
                    {v.score}/100
                  </span>
                </div>
                <div className="prob-track" style={{ height: '7px' }}>
                  <div
                    className={`prob-fill ${v.score >= 75 ? 'coral' : v.score >= 55 ? '' : 'teal'}`}
                    style={{ width: `${v.score}%` }}
                  />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: '0.18rem' }}>{v.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Butterfly-Effect Cascade Chains */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2><GitBranch size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--teal)' }} />Butterfly-Effect Cascade Chains</h2>
            <p className="section-desc">How today’s live events ripple into second- and third-order consequences — and your next opportunity.</p>
          </div>
        </div>

        <div className="grid-2">
          {BUTTERFLY_CHAINS.map((chain) => (
            <article className="card" key={chain.id}>
              <div className="card-meta">
                <span className={`badge badge-${chain.tone}`}>Cascade Map</span>
              </div>
              <h3>{chain.title}</h3>
              <div className="cascade-list">
                {chain.steps.map((st, idx) => (
                  <div className="cascade-step" key={idx}>
                    <span className="mono cascade-tag">{st.stage}</span>
                    <span style={{ fontSize: '0.83rem', color: 'var(--text-soft)' }}>{st.detail}</span>
                    {idx < chain.steps.length - 1 && <ArrowRight size={13} color="var(--gold-ink)" className="cascade-arrow" />}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--line)', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                <strong style={{ color: 'var(--teal)' }}>For You:</strong> {chain.opportunity}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
