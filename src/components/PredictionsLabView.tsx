import { useMemo, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Clock,
  ExternalLink,
  Factory,
  History,
  Landmark,
  Orbit,
  ScanEye,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WORLD_FORECAST_AUDIT, WF_CALIBRATION } from '../data/forecastData';
import {
  EXOPLANET_TARGETS,
  EXPONENTIAL_CURVE_DATA,
  HISTORICAL_BACKTEST,
  LAB_HORIZON_PREDICTIONS,
  MISS_POST_MORTEMS,
  type LabHorizon,
  type LabPrediction,
} from '../data/predictionLab';
import {
  ALL_INDUSTRY_FIELDS,
  CROSS_DOMAIN_PREDICTIONS,
  TRANSPORT_ERAS,
  type FieldEvolutionRow,
  type TransportEraRow,
} from '../data/civilizationEvolution';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot, ForecastFactors } from '../lib/liveSignals';
import { FutureOracleView } from './FutureOracleView';
import type { ReaderPayload } from './ReaderDrawer';

interface PredictionsLabViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
  onOpenReader: (payload: ReaderPayload) => void;
  onNavigate: (route: string) => void;
}

const HORIZONS: Array<{ id: LabHorizon; label: string; sub: string }> = [
  { id: '1d', label: 'Next Day', sub: '24 Hours' },
  { id: '7d', label: '1 Week', sub: '7 Days' },
  { id: '30d', label: '1 Month', sub: '30 Days' },
  { id: '1y', label: '1 Year', sub: '2027' },
  { id: '50y', label: '50 Years', sub: '2026–2076' },
  { id: '100y', label: '100 Years', sub: '2026–2126' },
  { id: '500y', label: '500 Years', sub: '2026–2526' },
  { id: '1000y', label: '1,000 Years', sub: '2026–3026' },
  { id: '5000y', label: '5,000 Years', sub: '2026–7026' },
];

function fuseFactors(
  f: ForecastFactors,
  weights: ForecastFactors,
  growthMode: 'exponential' | 'linear',
  expBoostPct = 0,
): number {
  const sum = weights.science + weights.ml + weights.astronomy + weights.astrology;
  const raw = sum <= 0
    ? (f.science + f.ml) / 2
    : (f.science * weights.science + f.ml * weights.ml + f.astronomy * weights.astronomy + f.astrology * weights.astrology) / sum;
  const adjusted = growthMode === 'exponential' ? raw : raw - expBoostPct * 0.6;
  return Math.max(8, Math.min(99, Math.round(adjusted)));
}

type FieldFilterId = 'all' | 'transport' | 'tech' | 'industries' | 'geo' | 'lucknow' | 'space';

const FIELD_FILTERS: Array<{ id: FieldFilterId; label: string }> = [
  { id: 'all', label: 'All Fields' },
  { id: 'transport', label: 'Transport & Vehicles' },
  { id: 'tech', label: 'Tech, AI & Cyber' },
  { id: 'industries', label: 'Industries, Food & Med' },
  { id: 'geo', label: 'Geopolitics & Society' },
  { id: 'lucknow', label: 'Lucknow & India' },
  { id: 'space', label: 'Space & Sky' },
];

function matchesField(domain: string, filter: FieldFilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'transport') return /transport|vehicle|ev|telepresence/i.test(domain);
  if (filter === 'tech') return /ai|cyber|tech|compute|digital|hn/i.test(domain);
  if (filter === 'industries') return /industr|econom|food|med|energy|work|govt/i.test(domain);
  if (filter === 'geo') return /geo|global|cuba|society|policy|disaster|rule/i.test(domain);
  if (filter === 'lucknow') return /lucknow|india/i.test(domain);
  if (filter === 'space') return /space|astro|exoplanet|kardashev|planet|alien/i.test(domain);
  return true;
}

export function PredictionsLabView({ snapshot, ephemeris, onOpenReader, onNavigate }: PredictionsLabViewProps) {
  const [sub, setSub] = useState<'horizons' | 'transport' | 'oracle' | 'reviews' | 'backtest'>('horizons');
  const [horizon, setHorizon] = useState<LabHorizon>('500y');
  const [fieldFilter, setFieldFilter] = useState<FieldFilterId>('all');
  const [growthMode, setGrowthMode] = useState<'exponential' | 'linear'>('exponential');
  const [btSpan, setBtSpan] = useState<'all' | '50y' | '100y' | '5000y'>('all');
  const [weights, setWeights] = useState<ForecastFactors>({
    science: 45,
    ml: 35,
    astronomy: 12,
    astrology: 8,
  });

  // Combine curated multi-horizon lab items + cross-domain transport/industry calls + live 4h autoForecasts
  const allPredictions: LabPrediction[] = useMemo(() => {
    const liveItems: LabPrediction[] = (snapshot?.autoForecasts || []).map((af) => ({
      id: af.id,
      horizon: (af.horizon || '7d') as LabHorizon,
      domain: af.domain,
      title: af.prediction,
      detail: af.criteria,
      deepAnalysis: [
        `Auto-generated from live 44-source telemetry (${af.basis}).`,
        `Resolution criteria: ${af.criteria}. Scheduled evaluation date: ${af.resolvesOn}.`,
      ],
      regions: [af.domain],
      targetWindow: af.resolvesOn,
      factors: af.factors || {
        science: af.chancePct,
        ml: Math.max(30, af.chancePct - 3),
        astronomy: 55,
        astrology: 58,
      },
      expBoostPct: 2,
      status: 'open' as const,
      driver: af.basis,
      sourceUrl: af.sourceUrl,
    }));
    return [...LAB_HORIZON_PREDICTIONS, ...CROSS_DOMAIN_PREDICTIONS, ...liveItems];
  }, [snapshot]);

  const activeHorizonList = useMemo(
    () => allPredictions.filter((p) => p.horizon === horizon && matchesField(p.domain, fieldFilter)),
    [allPredictions, horizon, fieldFilter],
  );

  const horizonCounts = useMemo(() => {
    const map: Record<LabHorizon, number> = {
      '1d': 0, '7d': 0, '30d': 0, '1y': 0, '50y': 0, '100y': 0, '500y': 0, '1000y': 0, '5000y': 0,
    };
    for (const p of allPredictions) {
      if (matchesField(p.domain, fieldFilter)) map[p.horizon] = (map[p.horizon] || 0) + 1;
    }
    return map;
  }, [allPredictions, fieldFilter]);

  const openPredictionDetail = (p: LabPrediction, fused: number) => {
    const links: Array<{ label: string; url: string }> = [
      ...(p.sources || []),
      ...(p.sourceUrl ? [{ label: 'Primary Source Link', url: p.sourceUrl }] : []),
      { label: 'Wikipedia / Research Search', url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(p.title.slice(0, 80))}` },
    ];
    onOpenReader({
      kind: 'prediction',
      title: p.title,
      badge: `${p.domain} · ${p.targetWindow}`,
      meta: `${fused}% (${growthMode === 'exponential' ? 'Exponential/S-Curve' : 'Linear'}) · SCI ${p.factors.science}% · ML ${p.factors.ml}% · AST ${p.factors.astronomy}% · VED ${p.factors.astrology}%`,
      paragraphs: [
        p.detail,
        ...(p.deepAnalysis || []),
        `Driver & methodology: ${p.driver}. Regions/Systems: ${(p.regions || ['Global']).join(', ')}.`,
      ],
      links,
      googleQuery: p.title.slice(0, 100),
      relatedNews: (snapshot?.newsFeed || [])
        .filter((n) => p.domain.toLowerCase().split(/[\s/]+/).some((tok) => tok.length >= 4 && `${n.title} ${n.regions.join(' ')}`.toLowerCase().includes(tok)))
        .slice(0, 5),
    });
  };

  const openTransportDetail = (t: TransportEraRow) => {
    onOpenReader({
      kind: 'prediction',
      title: `Transport Era: ${t.era}`,
      badge: `Vehicle Needed: ${t.personalVehicleNeeded}`,
      meta: `Top speed: ${t.topSpeed} · Power: ${t.powerSource}`,
      paragraphs: [
        `Modes: ${t.primaryModes}`,
        t.summary,
        ...t.deepDive,
        `Lucknow / Global Impact: ${t.lucknowOrGlobalImpact}`,
      ],
      links: t.sources,
      googleQuery: t.googleQuery,
    });
  };

  const openFieldDetail = (f: FieldEvolutionRow) => {
    onOpenReader({
      kind: 'prediction',
      title: `${f.field} — Past to 5,000 Years Ahead`,
      badge: 'ALL-FIELDS EVOLUTION',
      meta: `Vehicle impact: ${f.vehicleDependency}`,
      paragraphs: [
        f.summary,
        `Previous Era: ${f.previousEra}`,
        `Today (2026): ${f.today2026}`,
        `50–100 Years Ahead: ${f.future50_100y}`,
        `500–5,000 Years Ahead: ${f.future500_5000y}`,
        ...f.deepDive,
      ],
      links: f.sources,
      googleQuery: f.googleQuery,
    });
  };

  const auditHits = WORLD_FORECAST_AUDIT.filter((r) => r.verdict !== 'miss').length;
  const auditTotal = WORLD_FORECAST_AUDIT.length;
  const btHits = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'hit').length;
  const btPartial = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'partial').length;
  const btMiss = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'missed').length;
  const avgBrier = (WORLD_FORECAST_AUDIT.reduce((s, r) => s + r.brier, 0) / auditTotal).toFixed(3);
  const filteredBacktest = HISTORICAL_BACKTEST.filter((b) => btSpan === 'all' || b.span === btSpan);
  const isDeepSpace = horizon === '500y' || horizon === '1000y' || horizon === '5000y';

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">UNIFIED MULTI-FACTOR PREDICTION &amp; VERIFICATION LAB · 24H TO 5,000 YEARS</div>
        <h1>Science + ML + Astronomy + Astrology — from tomorrow out to 5,000 years</h1>
        <p className="hero-lead">
          Combines live sensors &amp; physics (<strong>Science</strong>), base rates &amp; compounding curves (<strong>ML / Exponential</strong>), deterministic orbital cycles (<strong>Astronomy</strong>), and traditional Vedic timing (<strong>Astrology</strong>) — including geopolitics, exoplanet habitability, and a <strong>5,000-year historical backtest</strong>.
        </p>
        <div style={{ marginTop: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <button className="oracle-submit" onClick={() => onNavigate('govt')} style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}>
            <Landmark size={14} /> Open Govt Pay (Railways ₹1.5Cr · Army iDEX · UP StartInUP)
          </button>
          <button
            className={`seg-btn ${growthMode === 'exponential' ? 'active' : ''}`}
            onClick={() => setGrowthMode((m) => (m === 'exponential' ? 'linear' : 'exponential'))}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <TrendingUp size={13} /> Growth Model: <strong>{growthMode === 'exponential' ? 'Exponential / S-Curve' : 'Linear Baseline'}</strong>
          </button>
        </div>
      </section>

      {/* Clean Sub-tab Strip */}
      <div className="filter-row" style={{ marginBottom: '1.15rem' }}>
        <button className={`pill-btn ${sub === 'horizons' ? 'active' : ''}`} onClick={() => setSub('horizons')}>
          <Clock size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> 24h → 5,000y Predictions ({allPredictions.length})
        </button>
        <button className={`pill-btn ${sub === 'transport' ? 'active' : ''}`} onClick={() => setSub('transport')}>
          <Car size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> Transport, Vehicles &amp; All Industries ({TRANSPORT_ERAS.length + ALL_INDUSTRY_FIELDS.length})
        </button>
        <button className={`pill-btn ${sub === 'oracle' ? 'active' : ''}`} onClick={() => setSub('oracle')}>
          <ScanEye size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> Ask &amp; Simulate
        </button>
        <button className={`pill-btn ${sub === 'reviews' ? 'active' : ''}`} onClick={() => setSub('reviews')}>
          <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> Accuracy Reviews &amp; Miss Lab
        </button>
        <button className={`pill-btn ${sub === 'backtest' ? 'active' : ''}`} onClick={() => setSub('backtest')}>
          <History size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> 5,000y Backtest ({HISTORICAL_BACKTEST.length})
        </button>
      </div>

      {/* 1. HORIZONS + INTERACTIVE FUSION WEIGHTS */}
      {sub === 'horizons' && (
        <div>
          <div className="card" style={{ marginBottom: '1.05rem' }}>
            <div className="card-meta" style={{ marginBottom: '0.45rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--gold-ink)' }}>
                <Sliders size={14} /> Multi-Factor Ensemble Weights (Click any prediction below to Read More!)
              </span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--muted)' }}>
                Mode: {growthMode === 'exponential' ? 'Exponential / S-Curve' : 'Linear Baseline'}
              </span>
            </div>
            <div className="grid-4" style={{ gap: '0.75rem' }}>
              {([
                ['science', 'Science & Sensors', 'var(--teal)'],
                ['ml', 'ML / Statistical', 'var(--blue)'],
                ['astronomy', 'Astronomy (NASA)', 'var(--gold)'],
                ['astrology', 'Astrology (Vedic)', 'var(--coral)'],
              ] as const).map(([key, label, col]) => (
                <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{label}</span>
                    <strong className="mono" style={{ color: col }}>{weights[key]}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={weights[key]}
                    onChange={(e) => setWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    style={{ accentColor: col }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="filter-row" style={{ marginBottom: '0.75rem' }}>
            {FIELD_FILTERS.map((f) => (
              <button
                key={f.id}
                className={`seg-btn ${fieldFilter === f.id ? 'active' : ''}`}
                onClick={() => setFieldFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="horizon-strip" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(112px, 1fr))' }}>
            {HORIZONS.map((h) => (
              <button
                key={h.id}
                className={`horizon-btn ${horizon === h.id ? 'active' : ''}`}
                onClick={() => setHorizon(h.id)}
              >
                <span className="horizon-label">{h.label}</span>
                <span className="horizon-sub">{h.sub} · {horizonCounts[h.id]}</span>
              </button>
            ))}
          </div>

          <div className="grid-2">
            {activeHorizonList.map((p) => {
              const fused = fuseFactors(p.factors, weights, growthMode, p.expBoostPct || 0);
              return (
                <article
                  key={p.id}
                  className="card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => openPredictionDetail(p, fused)}
                >
                  <div className="card-meta">
                    <span className="badge badge-blue">{p.domain}</span>
                    <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700, fontSize: '0.9rem' }}>
                      {fused}% {growthMode === 'exponential' ? 'exp' : 'lin'}
                    </span>
                  </div>
                  <div className="prob-track" style={{ height: '7px' }}>
                    <div className="prob-fill teal" style={{ width: `${fused}%` }} />
                  </div>
                  <h3 style={{ fontSize: '0.96rem', lineHeight: 1.38 }}>{p.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{p.detail}</p>
                  {p.regions && p.regions.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {p.regions.slice(0, 4).map((r) => (
                        <span key={r} className="badge badge-muted" style={{ fontSize: '0.66rem' }}>{r}</span>
                      ))}
                    </div>
                  )}
                  <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', fontSize: '0.68rem', color: 'var(--muted)' }}>
                    <span style={{ color: 'var(--teal)' }}>SCI {p.factors.science}%</span>
                    <span style={{ color: 'var(--blue)' }}>ML {p.factors.ml}%</span>
                    <span style={{ color: 'var(--gold-ink)' }}>AST {p.factors.astronomy}%</span>
                    <span style={{ color: 'var(--coral)' }}>VED {p.factors.astrology}%</span>
                    <span>· {p.targetWindow}</span>
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: '0.45rem', borderTop: '1px solid var(--line)', fontSize: '0.78rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><strong>Driver:</strong> {p.driver}</span>
                    <span style={{ color: 'var(--gold-ink)', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      Read more <ExternalLink size={11} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {activeHorizonList.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '1.4rem', marginTop: '0.75rem' }}>
              <p style={{ color: 'var(--muted)' }}>
                No predictions in <strong>{HORIZONS.find((h) => h.id === horizon)?.label}</strong> match that single field filter.
              </p>
              <button className="seg-btn active" style={{ marginTop: '0.55rem', alignSelf: 'center' }} onClick={() => setFieldFilter('all')}>
                Show All Fields
              </button>
            </div>
          )}

          {/* Deep-Future Exponential Chart & Exoplanet Habitability Table */}
          {isDeepSpace && (
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="chart-box">
                <h3 style={{ fontSize: '1rem', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <TrendingUp size={16} color="var(--teal)" /> 5,000-Year Backtrack + Projection: Linear vs Exponential Reality (3000 BCE → 7026 CE)
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.6rem' }}>
                  Human history breaks linear trends repeatedly (printing press → Industrial Revolution → rockets → AI). Toggle the Growth Model above to compare probability impacts.
                </p>
                <div className="chart-inner">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={EXPONENTIAL_CURVE_DATA} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                      <XAxis dataKey="era" tick={{ fill: 'var(--muted)', fontSize: 10.5 }} />
                      <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--line-strong)', borderRadius: '10px', fontSize: '0.8rem' }} />
                      <Legend wrapperStyle={{ fontSize: '0.76rem' }} />
                      <Area type="monotone" dataKey="exponentialIndex" name="Exponential / S-Curve Capability" stroke="#2fa89b" fill="#2fa89b" fillOpacity={0.25} strokeWidth={2.5} />
                      <Area type="monotone" dataKey="linearIndex" name="Naive Linear Extrapolation" stroke="#d9a441" fill="#d9a441" fillOpacity={0.12} strokeWidth={2} strokeDasharray="5 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="section" style={{ marginBottom: 0 }}>
                <div className="section-head">
                  <div>
                    <h2><Orbit size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Other Planetary Systems &amp; Exoplanet Habitability Outlook</h2>
                    <p className="section-desc">Physics-grounded comparison of travel times (chemical vs 0.1c laser sail), biosignature odds, and realistic habitation windows.</p>
                  </div>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>World / Target</th>
                        <th>Distance</th>
                        <th>Chemical Rocket</th>
                        <th>0.1c Laser Sail</th>
                        <th>Simple Life Odds (500y)</th>
                        <th>Habitation Window</th>
                        <th>Key Physics Hurdle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {EXOPLANET_TARGETS.map((ex) => (
                        <tr key={ex.name}>
                          <td><strong>{ex.name}</strong><div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{ex.system}</div></td>
                          <td className="mono" style={{ fontSize: '0.78rem' }}>{ex.distance}</td>
                          <td className="mono" style={{ fontSize: '0.78rem' }}>{ex.chemTravel}</td>
                          <td className="mono" style={{ fontSize: '0.78rem', color: 'var(--teal)' }}>{ex.laserSail01c}</td>
                          <td className="mono" style={{ fontWeight: 700, color: 'var(--gold-ink)' }}>{ex.biosignatureChance500y}%</td>
                          <td style={{ fontSize: '0.8rem' }}>{ex.habitationWindow}</td>
                          <td style={{ fontSize: '0.79rem', color: 'var(--muted)', maxWidth: '220px' }}>{ex.keyChallenge}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 1B. TRANSPORT ERAS, VEHICLE NECESSITY & ALL-FIELDS INDUSTRIES */}
      {sub === 'transport' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section className="section" style={{ marginBottom: 0 }}>
            <div className="section-head">
              <div>
                <h2><Car size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Modes of Transport: Past Eras → 5,000 Years Ahead</h2>
                <p className="section-desc">Tracks how humans &amp; cargo move — and explicitly predicts when personal vehicles are required vs obsolete. Click any row to expand full details or Google it.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Era</th>
                    <th>Primary Modes of Transport</th>
                    <th>Power Source</th>
                    <th>Top Speed</th>
                    <th>Personal Vehicle Required?</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSPORT_ERAS.map((t) => {
                    const isReq = /required|optional/i.test(t.personalVehicleNeeded);
                    const isObs = /obsolete|no on earth/i.test(t.personalVehicleNeeded);
                    return (
                      <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => openTransportDetail(t)}>
                        <td className="mono" style={{ fontWeight: 700, color: t.span === 'future' ? 'var(--teal)' : t.span === 'present' ? 'var(--gold-ink)' : 'var(--text)', whiteSpace: 'nowrap' }}>
                          {t.era}
                        </td>
                        <td style={{ maxWidth: '300px', fontSize: '0.84rem' }}>{t.primaryModes}</td>
                        <td style={{ maxWidth: '170px', fontSize: '0.8rem', color: 'var(--muted)' }}>{t.powerSource}</td>
                        <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{t.topSpeed}</td>
                        <td>
                          <span className={`badge ${isObs ? 'badge-teal' : isReq ? 'badge-amber' : 'badge-muted'}`}>
                            {t.personalVehicleNeeded}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--gold-ink)', fontWeight: 600, fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', whiteSpace: 'nowrap' }}>
                            Expand / Google <ExternalLink size={11} />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" style={{ marginBottom: 0 }}>
            <div className="section-head">
              <div>
                <h2><Factory size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--blue)' }} />All Fields &amp; Future Industries ({ALL_INDUSTRY_FIELDS.length} Sectors)</h2>
                <p className="section-desc">How Technology, Transport, Manufacturing, Food/Agri, Medicine, Energy, Governance &amp; Defense evolve from Past → Today → 50–100y → 500–5,000y. Click any card to read more or Google it.</p>
              </div>
            </div>
            <div className="grid-2">
              {ALL_INDUSTRY_FIELDS.map((f) => (
                <article
                  key={f.id}
                  className="card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => openFieldDetail(f)}
                >
                  <div className="card-meta">
                    <span className={`badge badge-${f.badgeTone}`}>{f.field}</span>
                    <span style={{ color: 'var(--gold-ink)', fontWeight: 600, fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      Expand / Google <ExternalLink size={11} />
                    </span>
                  </div>
                  <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text)' }}>{f.summary}</p>
                  <div className="kv-list">
                    <div className="kv-item"><strong>Past Era:</strong> {f.previousEra}</div>
                    <div className="kv-item"><strong>Today (2026):</strong> {f.today2026}</div>
                    <div className="kv-item"><strong>50–100y Ahead:</strong> {f.future50_100y}</div>
                    <div className="kv-item"><strong>500–5,000y Ahead:</strong> {f.future500_5000y}</div>
                    <div className="kv-item" style={{ color: 'var(--teal)' }}><strong>Vehicle Impact:</strong> {f.vehicleDependency}</div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. INTERACTIVE ASK & SIMULATE */}
      {sub === 'oracle' && <FutureOracleView snapshot={snapshot} ephemeris={ephemeris} />}

      {/* 3. ACCURACY REVIEWS & MISS POST-MORTEM LAB */}
      {sub === 'reviews' && (
        <div>
          <div className="kpi-grid" style={{ marginBottom: '1.2rem' }}>
            <div className="kpi-card">
              <div className="kpi-label">Verified Benchmark Hits</div>
              <div className="kpi-value" style={{ color: 'var(--teal)' }}>{auditHits} / {auditTotal}</div>
              <div className="kpi-sub">90% true (7 direct hits + 2 blocked-but-true)</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Verified Misses</div>
              <div className="kpi-value" style={{ color: 'var(--coral)' }}>{MISS_POST_MORTEMS.filter((m) => m.outcome === 'Missed').length}</div>
              <div className="kpi-sub">Every miss logged below with root-cause fix</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Audit Brier Score</div>
              <div className="kpi-value">{avgBrier}</div>
              <div className="kpi-sub">0.00 = perfect, 0.25 = coin flip</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Catch-Up Queue</div>
              <div className="kpi-value">{snapshot?.missedEvents?.length ?? 0}</div>
              <div className="kpi-sub">Breaking events auto-assigned follow-ups</div>
            </div>
          </div>

          <section className="section">
            <div className="section-head">
              <div>
                <h2>Why Misses Happened &amp; Fixes Applied</h2>
                <p className="section-desc">Treating every miss &amp; linear bias as training feedback to systematically tighten calibration.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Event / Call</th>
                    <th>Outcome</th>
                    <th>Root Cause Category</th>
                    <th>Why It Failed</th>
                    <th>Upgrade Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {MISS_POST_MORTEMS.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600, maxWidth: '240px' }}>{m.event}</td>
                      <td>
                        <span className={`badge ${m.outcome === 'Missed' ? 'badge-coral' : 'badge-amber'}`}>{m.outcome}</span>
                      </td>
                      <td><span className="badge badge-muted">{m.category}</span></td>
                      <td style={{ maxWidth: '260px', fontSize: '0.84rem' }}>{m.whyItFailed}</td>
                      <td style={{ maxWidth: '280px', fontSize: '0.84rem', color: 'var(--teal)' }}>{m.upgradeApplied}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section">
            <div className="chart-box">
              <h3 style={{ fontSize: '0.98rem', marginBottom: '0.6rem' }}>Probability Calibration (Assigned % vs Actual Observed Hit %)</h3>
              <div className="chart-inner">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WF_CALIBRATION} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                    <XAxis dataKey="band" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <YAxis domain={[0, 105]} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--line-strong)', borderRadius: '10px', fontSize: '0.8rem' }} />
                    <Legend wrapperStyle={{ fontSize: '0.76rem' }} />
                    <Bar dataKey="predicted" name="Avg Assigned %" fill="#5c9ad6" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="actual" name="Observed Hit %" fill="#2fa89b" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 4. 5,000-YEAR HISTORICAL BACKTEST (3000 BCE → 2026 CE) */}
      {sub === 'backtest' && (
        <div>
          <div className="kpi-grid" style={{ marginBottom: '1.1rem' }}>
            <div className="kpi-card">
              <div className="kpi-label">Backtest Hits</div>
              <div className="kpi-value" style={{ color: 'var(--teal)' }}>{btHits}</div>
              <div className="kpi-sub">Clear science / macro / orbital convergence</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Partial (Linear Bias)</div>
              <div className="kpi-value" style={{ color: 'var(--gold-ink)' }}>{btPartial}</div>
              <div className="kpi-sub">Underestimated exponential speed / timing</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Missed (Lessons Learned)</div>
              <div className="kpi-value" style={{ color: 'var(--coral)' }}>{btMiss}</div>
              <div className="kpi-sub">Black swans &amp; blind spots → fixed rules</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label"><Sparkles size={14} color="var(--blue)" /> Core Lesson</div>
              <div className="kpi-value" style={{ fontSize: '1.1rem', marginTop: '0.25rem' }}>Exp &gt; Linear</div>
              <div className="kpi-sub">Tech leaps compound; orbital physics locks</div>
            </div>
          </div>

          <div className="filter-row" style={{ marginBottom: '1rem' }}>
            <button className={`pill-btn ${btSpan === 'all' ? 'active' : ''}`} onClick={() => setBtSpan('all')}>Full 5,000 Years (3000 BCE–2026)</button>
            <button className={`pill-btn ${btSpan === '5000y' ? 'active' : ''}`} onClick={() => setBtSpan('5000y')}>Deep History (3000 BCE–1903)</button>
            <button className={`pill-btn ${btSpan === '100y' ? 'active' : ''}`} onClick={() => setBtSpan('100y')}>Last 100 Years</button>
            <button className={`pill-btn ${btSpan === '50y' ? 'active' : ''}`} onClick={() => setBtSpan('50y')}>Last 50 Years</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Event</th>
                  <th>Verdict</th>
                  <th>Model Assessment</th>
                  <th>Why Missed / Lesson</th>
                  <th>Rule Added Forward</th>
                </tr>
              </thead>
              <tbody>
                {filteredBacktest.map((b) => (
                  <tr key={b.id}>
                    <td className="mono" style={{ fontWeight: 700, color: 'var(--gold-ink)', whiteSpace: 'nowrap' }}>{b.year}</td>
                    <td style={{ maxWidth: '210px' }}>
                      <a href={b.sourceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--text)', fontWeight: 600 }}>
                        {b.event} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                      </a>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{b.domain}</div>
                    </td>
                    <td>
                      {b.wouldPredict === 'hit' && <span className="badge badge-teal"><CheckCircle2 size={11} /> Hit</span>}
                      {b.wouldPredict === 'partial' && <span className="badge badge-amber">Partial</span>}
                      {b.wouldPredict === 'missed' && <span className="badge badge-coral"><XCircle size={11} /> Missed</span>}
                    </td>
                    <td style={{ maxWidth: '230px', fontSize: '0.82rem' }}>{b.modelNote}</td>
                    <td style={{ maxWidth: '210px', fontSize: '0.82rem', color: 'var(--muted)' }}>{b.missReason}</td>
                    <td style={{ maxWidth: '220px', fontSize: '0.82rem', color: 'var(--teal)' }}>{b.fixApplied}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
