import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, ExternalLink, ShieldCheck, Sparkles, Telescope, Cpu, AlertTriangle } from 'lucide-react';
import {
  COMPACT_MARKETS_SNAPSHOT,
  DAILY_BRIEF_BY_DATE,
  DIGITAL_PRODUCT_IDEAS,
  UPCOMING_DEADLINES,
  VERIFIED_PANCHANG_OVERLAY,
  WORLD_FORECAST_AUDIT,
} from '../data/forecastData';
import type { EphemerisReport } from '../lib/ephemeris';
import { countdownLabel, formatReadableDate, type DailyRefreshSnapshot, type KpPoint } from '../lib/liveSignals';

interface DailyViewProps {
  selectedDate: string;
  todayIso: string;
  ephemeris: EphemerisReport;
  kpData: KpPoint[];
  kpLive: boolean;
  snapshot: DailyRefreshSnapshot | null;
  onNavigate: (route: string) => void;
}

export function DailyView({ selectedDate, todayIso, ephemeris, kpData, kpLive, snapshot, onNavigate }: DailyViewProps) {
  const [showMarkets, setShowMarkets] = useState(false);

  const brief = DAILY_BRIEF_BY_DATE[selectedDate];
  const overlay = VERIFIED_PANCHANG_OVERLAY[selectedDate];
  const maxKp = kpData.length ? Math.max(...kpData.map((k) => k.kp)) : 3.67;

  const hits = WORLD_FORECAST_AUDIT.filter((a) => a.verdict === 'hit').length;
  const blockedTrue = WORLD_FORECAST_AUDIT.filter((a) => a.verdict === 'blocked_actually_true').length;

  const fallbackHighlights = [
    {
      domain: 'Astronomy',
      tone: 'gold' as const,
      title: `${ephemeris.moonPhaseName} (${ephemeris.moonIlluminationPct}% lit)`,
      summary: `Lunar age ${ephemeris.lunarAgeDays} days. Sun in ${ephemeris.planets[0].tropicalSign}, Moon in ${ephemeris.planets[1].tropicalSign}. Sunrise ${ephemeris.panchang.sunriseLocal}, sunset ${ephemeris.panchang.sunsetLocal}.`,
      action: 'Open Astronomy tab to inspect the live zodiac wheel and visibility timings.',
    },
    {
      domain: 'Vedic Panchang',
      tone: 'coral' as const,
      title: `${ephemeris.panchang.paksha} ${ephemeris.panchang.tithiName} · ${ephemeris.panchang.nakshatra}`,
      summary: `Yoga: ${ephemeris.panchang.yoga} (${ephemeris.panchang.yogaQuality}). Abhijit Muhurta: ${ephemeris.panchang.abhijitMuhurta}. Rahu Kaal: ${ephemeris.panchang.rahuKaal}.`,
      action: 'Computed live using pure-JS Lahiri sidereal ephemeris for your selected city.',
    },
    {
      domain: 'Western Aspects',
      tone: 'blue' as const,
      title: ephemeris.aspects[0]
        ? `${ephemeris.aspects[0].planetA} ${ephemeris.aspects[0].aspectName} ${ephemeris.aspects[0].planetB}`
        : 'Quiet aspect field',
      summary: ephemeris.aspects[0]
        ? `Orb ${ephemeris.aspects[0].orb}° — ${ephemeris.aspects[0].note}`
        : 'No tight major aspects inside orb today; steady background conditions.',
      action: 'Check Astrology tab for all active aspects and sign guidance.',
    },
    {
      domain: 'Digital Ecosystem',
      tone: 'teal' as const,
      title: 'Top builder signals remain active',
      summary: 'SIM-binding watchdog, sub-₹500 UPI reconciler, MeitY AI compliance kit, and model cost-router remain highest-urgency product opportunities.',
      action: 'Jump to AI & Builders to filter weekend MVPs.',
    },
  ];

  const highlights = brief ? brief.highlights : fallbackHighlights;

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="eyebrow">DAILY MULTI-FACTOR BRIEF · {formatReadableDate(selectedDate).toUpperCase()}</div>
        <h1>
          {brief
            ? brief.headline
            : `Live sky & digital forecast for ${formatReadableDate(selectedDate)}`}
        </h1>
        <p className="hero-lead">
          {brief
            ? brief.lead
            : `Dynamically computed ephemeris, Panchang, and planetary aspects for ${ephemeris.city.label}, paired with December 2026 AI releases and digital builder signals.`}
        </p>
        <div style={{ marginTop: '0.9rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button
            className="oracle-submit"
            onClick={() => onNavigate('oracle')}
          >
            Open Future Oracle (6h → 5y) <ArrowRight size={14} />
          </button>
          <button
            className="seg-btn"
            style={{ padding: '0.52rem 0.95rem' }}
            onClick={() => onNavigate('world')}
          >
            World &amp; Lucknow Live Radar
          </button>
        </div>
      </section>

      {/* Live Breaking Alerts Strip (Global + India + Lucknow) */}
      {snapshot?.breakingAlerts && snapshot.breakingAlerts.length > 0 && (
        <section className="section" style={{ marginBottom: '1.5rem' }}>
          <div className="section-head" style={{ marginBottom: '0.7rem' }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', color: 'var(--coral)' }}>
                <AlertTriangle size={16} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />
                Live Breaking Alerts ({snapshot.breakingAlerts.length})
              </h2>
              <p className="section-desc">Captured automatically across {snapshot.sourcesSummary?.total ?? 36} live feeds (BBC, Guardian, Al Jazeera, NYT, DW, Hindu, TOI, NDTV, Lucknow, AI, Cyber &amp; NASA) every 4 hours.</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('world')}>
              Open World &amp; Lucknow Radar <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid-3">
            {snapshot.breakingAlerts.slice(0, 9).map((al) => (
              <a
                key={al.id}
                href={al.url}
                target="_blank"
                rel="noreferrer"
                className="card"
                style={{ textDecoration: 'none', color: 'inherit', padding: '0.88rem 1rem', borderColor: 'rgba(224,109,83,0.34)' }}
              >
                <div className="card-meta">
                  <span className="badge badge-coral">{al.regions[0] || al.bucket}</span>
                  <span className="mono">{al.source}</span>
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.38 }}>
                  {al.title}
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* For You: Lucknow + Active AI Builder Focus */}
      <section className="section" style={{ marginBottom: '1.6rem' }}>
        <div className="grid-2">
          <div className="card">
            <div className="card-meta">
              <span className="badge badge-gold">Lucknow Focus</span>
              <span className="mono">26.85°N, 80.95°E</span>
            </div>
            <h3>
              {snapshot?.lucknowWeather
                ? `${snapshot.lucknowWeather.tempC}°C · Rain risk ${snapshot.lucknowWeather.daily?.[0]?.rainProbPct ?? 0}% today / ${snapshot.lucknowWeather.daily?.[1]?.rainProbPct ?? 0}% tomorrow`
                : 'Lucknow Live Weather & Local Pulse'}
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-soft)' }}>
              {snapshot?.lucknowAqi
                ? `US AQI ${snapshot.lucknowAqi.usAqi} (PM2.5: ${snapshot.lucknowAqi.pm25}). `
                : ''}
              {snapshot?.lucknowHeadlines?.[0]?.title
                ? `Top local story: ${snapshot.lucknowHeadlines[0].title}`
                : 'Check World & Lucknow Radar for live UP & local advisories.'}
            </p>
            <button className="link-btn" style={{ marginTop: 'auto' }} onClick={() => onNavigate('world')}>
              All Lucknow news &amp; 3-day weather <ArrowRight size={14} />
            </button>
          </div>

          <div className="card">
            <div className="card-meta">
              <span className="badge badge-blue">For You · Builder Suite</span>
              <span className="mono">7 active products</span>
            </div>
            <h3>Direct Opportunities Across Your B2B AI Repos</h3>
            <div style={{ fontSize: '0.83rem', color: 'var(--text-soft)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <div><strong>Chatterdesk (WhatsApp AI):</strong> Ship a 1 Jan SIM-binding readiness check for Lucknow/India shops.</div>
              <div><strong>Ledgermint (Invoice AI):</strong> Add CERT-In bank-change call-back &amp; maker-checker verification.</div>
              <div><strong>Mediqo / BidLedger / Sitepulse:</strong> Position against MeitY’s 24 Dec AI agent draft (comments due 31 Jan).</div>
            </div>
            <button className="link-btn" style={{ marginTop: 'auto' }} onClick={() => onNavigate('digital')}>
              Full AI &amp; Digital Products Hub <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Audit Alert Banner on world-forecast-six.vercel.app */}
      <div className="callout warn" style={{ marginBottom: '1.6rem', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', maxWidth: '74ch' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.18rem', color: 'var(--amber-warn)' }} />
          <div>
            <div className="callout-title">Retroactive catch-up active: 28 Dec Cuba strike logged + 4-hour scanning enabled</div>
            <div>
              Neither <code>world-forecast-six.vercel.app</code> (frozen 20 Dec) nor our v1 snapshot caught today’s Havana airstrike beforehand. v2 now polls <strong>18 live global/India/Lucknow/AI feeds every 4 hours</strong> and auto-logs any missed breaking event for immediate follow-up tracking.
            </div>
          </div>
        </div>
        <button className="link-btn" onClick={() => onNavigate('audit')}>
          Catch-up ledger &amp; audit <ArrowRight size={14} />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label"><ShieldCheck size={14} color="var(--teal)" /> WF Dec 20–21 Audit</div>
          <div className="kpi-value">{hits + blockedTrue} / {WORLD_FORECAST_AUDIT.length}</div>
          <div className="kpi-sub">9 of 10 leaned right in reality (incl. H3 &amp; H4)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Telescope size={14} color="var(--gold)" /> Moon &amp; Space Weather</div>
          <div className="kpi-value">{ephemeris.moonIlluminationPct}% lit</div>
          <div className="kpi-sub">{ephemeris.moonPhaseName} · Kp ≤ {maxKp.toFixed(1)} ({kpLive ? 'live' : 'daily'})</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Sparkles size={14} color="var(--coral)" /> {ephemeris.city.label} Panchang</div>
          <div className="kpi-value" style={{ fontSize: '1.22rem', marginTop: '0.25rem' }}>{ephemeris.panchang.nakshatra}</div>
          <div className="kpi-sub">{ephemeris.panchang.paksha} {ephemeris.panchang.tithiName}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Cpu size={14} color="var(--blue)" /> Catch-Up Queue</div>
          <div className="kpi-value">{snapshot?.missedEvents?.length ?? 0} tracked</div>
          <div className="kpi-sub">{snapshot?.sourcesSummary ? `${snapshot.sourcesSummary.ok}/${snapshot.sourcesSummary.total} live sources` : `${DIGITAL_PRODUCT_IDEAS.length} build ideas active`}</div>
        </div>
      </div>

      {/* 4-Domain Highlights */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Four-Lens Signal Readout</h2>
            <p className="section-desc">Focused on AI, digital products, real-time astronomy, and astrology — kept grounded with clear sources.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="link-btn" onClick={() => onNavigate('digital')}>Explore AI &amp; Builds <ArrowRight size={14} /></button>
          </div>
        </div>
        <div className="grid-2">
          {highlights.map((h, i) => (
            <article className="card" key={i}>
              <div className="card-meta">
                <span className={`badge badge-${h.tone}`}>{h.domain}</span>
                <span className="mono">{selectedDate}</span>
              </div>
              <h3>{h.title}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-soft)' }}>{h.summary}</p>
              <div style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--line)', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                <strong style={{ color: 'var(--text)' }}>Action:</strong> {h.action}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Panchang Highlight Strip (when Dec 28 or Dec 29 selected) */}
      {overlay && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>Vedic Timing Window ({formatReadableDate(selectedDate)})</h2>
              <p className="section-desc">Cross-checked against Drik Panchang &amp; KundliGPT for New Delhi (IST); switch city above for local solar times.</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('astrology')}>All 12 signs &amp; aspects <ArrowRight size={14} /></button>
          </div>
          <div className="grid-3">
            <div className="card">
              <div className="kpi-label">Tithi &amp; Nakshatra</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontWeight: 600 }}>{overlay.tithiNote}</div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-soft)' }}>{overlay.nakshatraNote}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Abhijit Muhurta (Auspicious)</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--teal)' }}>{overlay.abhijitDelhi}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                Local {ephemeris.city.label} solar window: {ephemeris.panchang.abhijitMuhurta}
              </div>
            </div>
            <div className="card">
              <div className="kpi-label">Rahu Kaal (Avoid New Starts)</div>
              <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--coral)' }}>{overlay.rahuKaalDelhi}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>{overlay.specialNote}</div>
            </div>
          </div>
        </section>
      )}

      {/* Dynamic Countdowns (fixes world-forecast's hardcoded "11 days" bug) */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Upcoming Deadlines &amp; Windows</h2>
            <p className="section-desc">Countdowns are calculated dynamically relative to today ({todayIso}) — never frozen in a static snapshot.</p>
          </div>
        </div>
        <div className="grid-3">
          {UPCOMING_DEADLINES.map((dl) => {
            const label = countdownLabel(dl.dateIso, todayIso);
            const urgent = label === 'Today' || label === 'Tomorrow' || /^\d+ days/.test(label) && parseInt(label, 10) <= 5;
            return (
              <div className="card" key={dl.id}>
                <div className="card-meta">
                  <span className={`badge ${urgent ? 'badge-coral' : 'badge-blue'}`}>{dl.category}</span>
                  <span className="mono" style={{ color: urgent ? 'var(--coral)' : 'var(--gold-ink)', fontWeight: 600 }}>
                    {label}
                  </span>
                </div>
                <h3 style={{ fontSize: '0.96rem' }}>{dl.title}</h3>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-soft)' }}>{dl.action}</p>
                <div className="card-meta" style={{ marginTop: 'auto' }}>
                  <span className="mono">{dl.dateIso}</span>
                  <a href={dl.sourceUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    Source <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Optional Compact Markets Strip (kept minimized since user isn't focused on stocks) */}
      <section className="section">
        <button
          className="collapse-toggle"
          onClick={() => setShowMarkets((s) => !s)}
          aria-expanded={showMarkets}
        >
          <span>Optional: Markets &amp; Crypto Quick Snapshot (minimized by default)</span>
          {showMarkets ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {showMarkets && (
          <div className="grid-3" style={{ marginTop: '0.75rem' }}>
            {COMPACT_MARKETS_SNAPSHOT.map((m) => {
              const isBtc = m.label.includes('Bitcoin') && snapshot?.btcUsd;
              return (
                <div className="card" key={m.label}>
                  <div className="card-meta">
                    <span>{m.label}</span>
                    <span className="badge badge-muted">
                      {isBtc
                        ? `${snapshot!.btcUsd!.change24hPct >= 0 ? '+' : ''}${snapshot!.btcUsd!.change24hPct}% (24h)`
                        : m.change}
                    </span>
                  </div>
                  <div className="kpi-value" style={{ fontSize: '1.35rem' }}>
                    {isBtc ? `$${snapshot!.btcUsd!.price.toLocaleString('en-US')}` : m.value}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {isBtc ? 'Updated automatically by daily CoinGecko refresh.' : m.note}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
