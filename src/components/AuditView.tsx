import { useState } from 'react';
import {
  BarChart,
  Bar,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ExternalLink, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import {
  OPEN_PREDICTIONS_DEC29_31,
  WF_CALIBRATION,
  WF_DAILY_HISTORY,
  WORLD_FORECAST_AUDIT,
} from '../data/forecastData';
import { calcBrier, formatIstTimestamp, type DailyRefreshSnapshot } from '../lib/liveSignals';

interface AuditViewProps {
  snapshot: DailyRefreshSnapshot | null;
}

export function AuditView({ snapshot }: AuditViewProps) {
  const [filter, setFilter] = useState<'all' | 'hit' | 'blocked_actually_true' | 'miss'>('all');

  // Interactive Brier calculator
  const [brierProb, setBrierProb] = useState(70);
  const [brierOutcome, setBrierOutcome] = useState(true);

  const filteredAudit = WORLD_FORECAST_AUDIT.filter((row) => filter === 'all' || row.verdict === filter);
  const avgBrier = (WORLD_FORECAST_AUDIT.reduce((sum, r) => sum + r.brier, 0) / WORLD_FORECAST_AUDIT.length).toFixed(3);
  const combinedPredictions = [...(snapshot?.autoForecasts || []), ...OPEN_PREDICTIONS_DEC29_31];

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">OPEN AUDIT &amp; PROBABILITY LEDGER</div>
        <h1>How accurate was world-forecast-six.vercel.app — and what’s next?</h1>
        <p className="hero-lead">
          Independent verification of the frozen 20 Dec 2026 ledger from <code>world-forecast-six.vercel.app</code> against real-world outcomes through 27 Dec 2026, plus new pre-registered predictions for 29–31 Dec 2026.
        </p>
      </section>

      {/* Audit KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Days Stale</div>
          <div className="kpi-value" style={{ color: 'var(--coral)' }}>7 days</div>
          <div className="kpi-sub">Last run: 20 Dec 2026, 09:45 IST</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Actual Accuracy (10 calls)</div>
          <div className="kpi-value" style={{ color: 'var(--teal)' }}>9 / 10</div>
          <div className="kpi-sub">7 direct hits + 2 blocked true calls</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Audit Brier Score</div>
          <div className="kpi-value">{avgBrier}</div>
          <div className="kpi-sub">0.25 = coin flip (lower is better)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Registered Ahead</div>
          <div className="kpi-value">{combinedPredictions.length}</div>
          <div className="kpi-sub">
            {snapshot ? `Last cron: ${formatIstTimestamp(snapshot.updatedAt)}` : 'AI, Digital, Space, Timing & Optional'}
          </div>
        </div>
      </div>

      {/* Retroactive Missed Events & Catch-Up Queue */}
      {snapshot?.missedEvents && snapshot.missedEvents.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>Retroactive Catch-Up Queue (Missed Events Automatically Covered)</h2>
              <p className="section-desc">
                Any major breaking event that wasn’t in the previous cycle’s predictions (including the 28 Dec Cuba airstrike) is logged here and immediately assigned a follow-up forecast.
              </p>
            </div>
            <span className="badge badge-coral">{snapshot.missedEvents.length} caught up</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Domain</th>
                  <th>Missed Breaking Event &amp; Reason</th>
                  <th>Follow-Up Forecast</th>
                  <th>Resolves</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.missedEvents.map((m) => (
                  <tr key={m.id}>
                    <td className="mono" style={{ fontWeight: 700, whiteSpace: 'nowrap', color: 'var(--coral)' }}>{m.id}</td>
                    <td><span className="badge badge-amber">{m.domain}</span></td>
                    <td style={{ maxWidth: '340px' }}>
                      <a href={m.url} target="_blank" rel="noreferrer" style={{ color: 'var(--text)', fontWeight: 600 }}>
                        {m.title}
                      </a>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.18rem' }}>
                        {m.source} · {m.reason}
                      </div>
                    </td>
                    <td style={{ maxWidth: '320px' }}>
                      <div>{m.followUpPrediction}</div>
                      <span className="mono" style={{ color: 'var(--gold-ink)', fontSize: '0.78rem' }}>
                        Chance: {m.followUpChancePct}%
                      </span>
                    </td>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>{m.resolvesOn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Full Verification Table */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Fact-Checked Calls from world-forecast-six.vercel.app</h2>
            <p className="section-desc">Separating genuine calibration misses (A2) from HTTP 403 / unreachable-source bugs (H3, H4).</p>
          </div>
          <div className="filter-row">
            <button className={`pill-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All ({WORLD_FORECAST_AUDIT.length})</button>
            <button className={`pill-btn ${filter === 'hit' ? 'active' : ''}`} onClick={() => setFilter('hit')}>Hits (7)</button>
            <button className={`pill-btn ${filter === 'blocked_actually_true' ? 'active' : ''}`} onClick={() => setFilter('blocked_actually_true')}>Blocked but True (2)</button>
            <button className={`pill-btn ${filter === 'miss' ? 'active' : ''}`} onClick={() => setFilter('miss')}>Miss (1)</button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Forecast Call</th>
                <th>App Status</th>
                <th>Verified Real Outcome</th>
                <th>Verdict</th>
                <th>Brier</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.map((r) => (
                <tr key={r.id}>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--text)' }}>{r.id}</td>
                  <td style={{ maxWidth: '240px' }}>
                    <div style={{ color: 'var(--text)', fontWeight: 500 }}>{r.call}</div>
                    <div className="mono" style={{ color: 'var(--gold-ink)', marginTop: '0.18rem' }}>Chance: {r.chancePct}%</div>
                  </td>
                  <td><span className="badge badge-muted">{r.appStatus}</span></td>
                  <td style={{ maxWidth: '330px' }}>
                    <div>{r.realOutcome}</div>
                    <div style={{ marginTop: '0.2rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {r.note}{' '}
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer">
                        {r.sourceLabel} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                      </a>
                    </div>
                  </td>
                  <td>
                    {r.verdict === 'hit' && (
                      <span className="badge badge-teal"><CheckCircle2 size={12} /> Hit</span>
                    )}
                    {r.verdict === 'blocked_actually_true' && (
                      <span className="badge badge-amber"><AlertCircle size={12} /> True (Blocked)</span>
                    )}
                    {r.verdict === 'miss' && (
                      <span className="badge badge-coral"><XCircle size={12} /> Miss</span>
                    )}
                  </td>
                  <td className="mono">{r.brier.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Historical Accuracy & Calibration Charts */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Reported Track Record &amp; Calibration (12–20 Dec 2026)</h2>
            <p className="section-desc">Note minor ledger discrepancy found during audit: Overview claims 60/22 (82), table rows sum to 59/22 (81), detail markdown lists 83 settled.</p>
          </div>
        </div>
        <div className="grid-2">
          <div className="chart-box">
            <h3 style={{ fontSize: '0.96rem', marginBottom: '0.6rem' }}>Daily Outcomes &amp; Running % Right</h3>
            <div className="chart-inner">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={WF_DAILY_HISTORY} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" domain={[50, 100]} tick={{ fill: 'var(--gold-ink)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--line-strong)', borderRadius: '10px', fontSize: '0.8rem' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.76rem' }} />
                  <Bar yAxisId="left" dataKey="right" stackId="a" name="Right" fill="#2fa89b" radius={[0, 0, 0, 0]} />
                  <Bar yAxisId="left" dataKey="wrong" stackId="a" name="Wrong" fill="#e06d53" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="runningPct" name="Running %" stroke="#d9a441" strokeWidth={2.4} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-box">
            <h3 style={{ fontSize: '0.96rem', marginBottom: '0.6rem' }}>Probability Calibration by Band</h3>
            <div className="chart-inner">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WF_CALIBRATION} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                  <XAxis dataKey="band" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <YAxis domain={[0, 105]} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--line-strong)', borderRadius: '10px', fontSize: '0.8rem' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.76rem' }} />
                  <Bar dataKey="predicted" name="Avg Assigned %" fill="#5c9ad6" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="actual" name="Observed Hit %" fill="#d9a441" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* New Open Predictions (auto-refreshed + pre-registered) */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Pre-Registered &amp; Auto-Refreshed Predictions</h2>
            <p className="section-desc">Rows prefixed <code>AUTO-</code> regenerate every day at 09:00 IST from live NOAA SWPC &amp; AI press feeds via GitHub Actions.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Domain</th>
                <th>Prediction &amp; Basis</th>
                <th>Chance</th>
                <th>Resolves</th>
              </tr>
            </thead>
            <tbody>
              {combinedPredictions.map((p) => (
                <tr key={p.id}>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap' }}>{p.id}</td>
                  <td>
                    <span className={`badge ${p.domain.includes('AI') ? 'badge-blue' : p.domain.includes('Digital') ? 'badge-teal' : p.domain.includes('Space') ? 'badge-gold' : p.domain.includes('Astrology') ? 'badge-coral' : 'badge-muted'}`}>
                      {p.domain}
                    </span>
                  </td>
                  <td style={{ maxWidth: '460px' }}>
                    <div style={{ color: 'var(--text)', fontWeight: 500 }}>{p.prediction}</div>
                    <div style={{ fontSize: '0.79rem', color: 'var(--muted)', marginTop: '0.18rem' }}>
                      Basis: {p.basis} · Check: {p.criteria}
                    </div>
                  </td>
                  <td className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{p.chancePct}%</td>
                  <td className="mono" style={{ whiteSpace: 'nowrap' }}>{p.resolvesOn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Brier Calculator & Architecture Upgrade Notes */}
      <section className="section">
        <div className="grid-2">
          <div className="card">
            <h3>Interactive Brier Score Lab</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
              Lower Brier score = better calibration. Perfect = <code>0.000</code>, coin flip (50%) = <code>0.250</code>.
            </p>
            <div className="slider-row" style={{ marginTop: '0.4rem' }}>
              <span>Assigned chance</span>
              <input type="range" min={1} max={99} value={brierProb} onChange={(e) => setBrierProb(Number(e.target.value))} />
              <span className="mono" style={{ textAlign: 'right' }}>{brierProb}%</span>
            </div>
            <div className="filter-row" style={{ marginTop: '0.35rem' }}>
              <button className={`seg-btn ${brierOutcome ? 'active' : ''}`} onClick={() => setBrierOutcome(true)}>Outcome: Came True (1)</button>
              <button className={`seg-btn ${!brierOutcome ? 'active' : ''}`} onClick={() => setBrierOutcome(false)}>Outcome: Did Not Happen (0)</button>
            </div>
            <div style={{ marginTop: '0.5rem', fontSize: '1.35rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--gold-ink)' }}>
              Brier = {calcBrier(brierProb, brierOutcome).toFixed(3)}
            </div>
          </div>

          <div className="card">
            <h3>What Signal &amp; Sky Fixed vs Original App</h3>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.84rem', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <li><strong>No stale astronomy/dates:</strong> Pure-JS <code>astronomy-engine</code> + dynamic <code>daysUntil()</code> countdowns.</li>
              <li><strong>CORS-friendly live feeds:</strong> Direct NOAA SWPC Kp &amp; HN Algolia AI APIs + scheduled GitHub Actions refresh (<code>daily-signal-refresh.yml</code>).</li>
              <li><strong>Honest error separation:</strong> Unreachable sources are flagged <em>Source Blocked</em>, never mislabeled as forecast misses.</li>
              <li><strong>Self-hosted fonts:</strong> Bundled <code>@fontsource/inter</code> &amp; <code>@fontsource/space-grotesk</code> (zero Google Fonts network errors).</li>
              <li><strong>Explicit 404/fallback notice:</strong> Unknown hash routes notify the user instead of silently resetting.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
