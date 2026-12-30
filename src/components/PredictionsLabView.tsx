import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  ScanEye,
  ShieldCheck,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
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
  HISTORICAL_BACKTEST,
  LAB_HORIZON_PREDICTIONS,
  MISS_POST_MORTEMS,
  type LabHorizon,
} from '../data/predictionLab';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot, ForecastFactors } from '../lib/liveSignals';
import { FutureOracleView } from './FutureOracleView';

interface PredictionsLabViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
}

const HORIZONS: Array<{ id: LabHorizon; label: string; sub: string }> = [
  { id: '1d', label: 'Next Day', sub: '24 Hours' },
  { id: '7d', label: '1 Week', sub: '7 Days' },
  { id: '30d', label: '1 Month', sub: '30 Days' },
  { id: '1y', label: '1 Year', sub: '2027' },
  { id: '50y', label: '50 Years', sub: '2026–2076' },
  { id: '100y', label: '100 Years', sub: '2026–2126' },
];

function fuseFactors(f: ForecastFactors, weights: ForecastFactors): number {
  const sum = weights.science + weights.ml + weights.astronomy + weights.astrology;
  if (sum <= 0) return Math.round((f.science + f.ml) / 2);
  return Math.round((f.science * weights.science + f.ml * weights.ml + f.astronomy * weights.astronomy + f.astrology * weights.astrology) / sum);
}

export function PredictionsLabView({ snapshot, ephemeris }: PredictionsLabViewProps) {
  const [sub, setSub] = useState<'horizons' | 'oracle' | 'reviews' | 'backtest'>('horizons');
  const [horizon, setHorizon] = useState<LabHorizon>('1d');
  const [btSpan, setBtSpan] = useState<'all' | '50y' | '100y'>('all');
  const [weights, setWeights] = useState<ForecastFactors>({
    science: 45,
    ml: 35,
    astronomy: 12,
    astrology: 8,
  });

  // Combine curated multi-horizon lab items + live 4h autoForecasts
  const allPredictions = useMemo(() => {
    const liveItems = (snapshot?.autoForecasts || []).map((af) => ({
      id: af.id,
      horizon: (af.horizon || '7d') as LabHorizon,
      domain: af.domain,
      title: af.prediction,
      detail: af.criteria,
      targetWindow: af.resolvesOn,
      factors: af.factors || {
        science: af.chancePct,
        ml: Math.max(30, af.chancePct - 3),
        astronomy: 55,
        astrology: 58,
      },
      status: 'open' as const,
      driver: af.basis,
      sourceUrl: af.sourceUrl,
    }));
    return [...LAB_HORIZON_PREDICTIONS, ...liveItems];
  }, [snapshot]);

  const activeHorizonList = useMemo(
    () => allPredictions.filter((p) => p.horizon === horizon),
    [allPredictions, horizon],
  );

  const horizonCounts = useMemo(() => {
    const map: Record<LabHorizon, number> = { '1d': 0, '7d': 0, '30d': 0, '1y': 0, '50y': 0, '100y': 0 };
    for (const p of allPredictions) {
      map[p.horizon] = (map[p.horizon] || 0) + 1;
    }
    return map;
  }, [allPredictions]);

  // Verified scoreboard stats (honest benchmark combining audit + backtest)
  const auditHits = WORLD_FORECAST_AUDIT.filter((r) => r.verdict !== 'miss').length;
  const auditTotal = WORLD_FORECAST_AUDIT.length;
  const btHits = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'hit').length;
  const btPartial = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'partial').length;
  const btMiss = HISTORICAL_BACKTEST.filter((b) => b.wouldPredict === 'missed').length;
  const avgBrier = (WORLD_FORECAST_AUDIT.reduce((s, r) => s + r.brier, 0) / auditTotal).toFixed(3);

  const filteredBacktest = HISTORICAL_BACKTEST.filter((b) => btSpan === 'all' || b.span === btSpan);

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">UNIFIED MULTI-FACTOR PREDICTION &amp; VERIFICATION LAB</div>
        <h1>Science + ML + Astronomy + Astrology — tracked from 24 hours to 100 years</h1>
        <p className="hero-lead">
          Combines live sensors &amp; base rates (<strong>Science</strong>), statistical ensemble momentum (<strong>ML</strong>), deterministic orbital cycles (<strong>Astronomy</strong>), and traditional Vedic Panchang timing (<strong>Astrology</strong>) — paired with transparent hit/miss reviews and 100-year historical backtesting so every miss drives a concrete upgrade.
          <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
            Honesty note: Only deterministic astronomy (eclipses, lunar phases) approaches 100% accuracy. For chaotic real-world events, no model can guarantee 100% — instead, we measure every miss, fix blind spots, and maximize calibration.
          </span>
        </p>
      </section>

      {/* Clean Sub-tab Strip */}
      <div className="filter-row" style={{ marginBottom: '1.2rem' }}>
        <button className={`pill-btn ${sub === 'horizons' ? 'active' : ''}`} onClick={() => setSub('horizons')}>
          <Clock size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> 24h → 100y Predictions ({allPredictions.length})
        </button>
        <button className={`pill-btn ${sub === 'oracle' ? 'active' : ''}`} onClick={() => setSub('oracle')}>
          <ScanEye size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> Ask &amp; Simulate
        </button>
        <button className={`pill-btn ${sub === 'reviews' ? 'active' : ''}`} onClick={() => setSub('reviews')}>
          <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> Accuracy Reviews &amp; Miss Lab
        </button>
        <button className={`pill-btn ${sub === 'backtest' ? 'active' : ''}`} onClick={() => setSub('backtest')}>
          <History size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} /> 50y &amp; 100y Backtest ({HISTORICAL_BACKTEST.length})
        </button>
      </div>

      {/* 1. HORIZONS + INTERACTIVE FUSION WEIGHTS */}
      {sub === 'horizons' && (
        <div>
          <div className="card" style={{ marginBottom: '1.1rem' }}>
            <div className="card-meta" style={{ marginBottom: '0.45rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--gold-ink)' }}>
                <Sliders size={14} /> Multi-Factor Ensemble Weights (Live Recalculation)
              </span>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                Adjust how Science, ML, Astronomy &amp; Astrology fuse into the combined %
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

          <div className="horizon-strip" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 1fr))' }}>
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
              const fused = fuseFactors(p.factors, weights);
              return (
                <article key={p.id} className="card">
                  <div className="card-meta">
                    <span className="badge badge-blue">{p.domain}</span>
                    <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700, fontSize: '0.92rem' }}>
                      {fused}% fused
                    </span>
                  </div>
                  <div className="prob-track" style={{ height: '6px' }}>
                    <div className="prob-fill teal" style={{ width: `${fused}%` }} />
                  </div>
                  <h3 style={{ fontSize: '0.96rem', lineHeight: 1.38 }}>{p.title}</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{p.detail}</p>
                  <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', fontSize: '0.68rem', color: 'var(--muted)' }}>
                    <span style={{ color: 'var(--teal)' }}>SCI {p.factors.science}%</span>
                    <span style={{ color: 'var(--blue)' }}>ML {p.factors.ml}%</span>
                    <span style={{ color: 'var(--gold-ink)' }}>AST {p.factors.astronomy}%</span>
                    <span style={{ color: 'var(--coral)' }}>VED {p.factors.astrology}%</span>
                    <span>· {p.targetWindow}</span>
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: '0.45rem', borderTop: '1px solid var(--line)', fontSize: '0.78rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span><strong>Driver:</strong> {p.driver}</span>
                    {p.sourceUrl && (
                      <a href={p.sourceUrl} target="_blank" rel="noreferrer" style={{ whiteSpace: 'nowrap' }}>
                        Source <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE ASK & SIMULATE (reuses FutureOracleView) */}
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
                <p className="section-desc">Treating every miss as training feedback to systematically close blind spots.</p>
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
                        <span className={`badge ${m.outcome === 'Missed' ? 'badge-coral' : 'badge-amber'}`}>
                          {m.outcome}
                        </span>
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

          <section className="section">
            <div className="section-head">
              <div>
                <h2>Auto-Logged Catch-Up Events ({snapshot?.missedEvents?.length ?? 0})</h2>
                <p className="section-desc">Live breaking stories outside prior cycle forecasts automatically receive a follow-up prediction.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Domain</th>
                    <th>Missed Breaking Event</th>
                    <th>Auto Follow-Up Forecast</th>
                    <th>Resolves</th>
                  </tr>
                </thead>
                <tbody>
                  {(snapshot?.missedEvents || []).slice(0, 30).map((m) => (
                    <tr key={m.id}>
                      <td><span className="badge badge-amber">{m.domain}</span></td>
                      <td style={{ maxWidth: '300px' }}>
                        <a href={m.url} target="_blank" rel="noreferrer" style={{ color: 'var(--text)', fontWeight: 500 }}>{m.title}</a>
                      </td>
                      <td style={{ maxWidth: '320px', fontSize: '0.82rem' }}>{m.followUpPrediction} <span className="mono" style={{ color: 'var(--gold-ink)' }}>({m.followUpChancePct}%)</span></td>
                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>{m.resolvesOn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 4. 50-YEAR & 100-YEAR HISTORICAL BACKTEST (1926–2026) */}
      {sub === 'backtest' && (
        <div>
          <div className="kpi-grid" style={{ marginBottom: '1.1rem' }}>
            <div className="kpi-card">
              <div className="kpi-label">Backtest Hits</div>
              <div className="kpi-value" style={{ color: 'var(--teal)' }}>{btHits}</div>
              <div className="kpi-sub">Clear science / macro / orbital convergence</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Partial (Window Only)</div>
              <div className="kpi-value" style={{ color: 'var(--gold-ink)' }}>{btPartial}</div>
              <div className="kpi-sub">Right pressure, imprecise exact date</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Missed (Lessons Learned)</div>
              <div className="kpi-value" style={{ color: 'var(--coral)' }}>{btMiss}</div>
              <div className="kpi-sub">Black swans &amp; blind spots → fixed rules</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label"><Sparkles size={14} color="var(--blue)" /> Core Insight</div>
              <div className="kpi-value" style={{ fontSize: '1.1rem', marginTop: '0.25rem' }}>Physics &gt; Chaos</div>
              <div className="kpi-sub">Combine astronomy + science + ML + feeds</div>
            </div>
          </div>

          <div className="filter-row" style={{ marginBottom: '1rem' }}>
            <button className={`pill-btn ${btSpan === 'all' ? 'active' : ''}`} onClick={() => setBtSpan('all')}>All 100 Years (1926–2026)</button>
            <button className={`pill-btn ${btSpan === '50y' ? 'active' : ''}`} onClick={() => setBtSpan('50y')}>Last 50 Years (1976–2026)</button>
            <button className={`pill-btn ${btSpan === '100y' ? 'active' : ''}`} onClick={() => setBtSpan('100y')}>Earlier Century (1926–1975)</button>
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
                    <td className="mono" style={{ fontWeight: 700, color: 'var(--gold-ink)' }}>{b.year}</td>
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
