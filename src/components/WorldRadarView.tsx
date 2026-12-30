import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CloudRain,
  Globe2,
  MapPin,
  Search,
  CheckCircle2,
  XCircle,
  Wind,
  Activity,
} from 'lucide-react';
import { formatIstTimestamp, type DailyRefreshSnapshot, type NewsItem } from '../lib/liveSignals';

interface WorldRadarViewProps {
  snapshot: DailyRefreshSnapshot | null;
  onOpenNews?: (item: NewsItem) => void;
  onSearchGlobal?: (q: string) => void;
}

const BUCKET_FILTERS: Array<{ id: 'all' | 'lucknow' | 'india' | 'global' | 'ai'; label: string }> = [
  { id: 'all', label: 'All Feeds' },
  { id: 'lucknow', label: 'Lucknow / UP' },
  { id: 'india', label: 'India' },
  { id: 'global', label: 'Global & Geopolitics' },
  { id: 'ai', label: 'AI Industry' },
];

function aqiLabel(aqi: number): { text: string; badge: string } {
  if (aqi <= 50) return { text: 'Good', badge: 'badge-teal' };
  if (aqi <= 100) return { text: 'Moderate', badge: 'badge-blue' };
  if (aqi <= 150) return { text: 'Unhealthy (Sensitive)', badge: 'badge-amber' };
  if (aqi <= 200) return { text: 'Unhealthy', badge: 'badge-coral' };
  return { text: 'Very Unhealthy', badge: 'badge-coral' };
}

export function WorldRadarView({ snapshot, onOpenNews, onSearchGlobal }: WorldRadarViewProps) {
  const [bucket, setBucket] = useState<'all' | 'lucknow' | 'india' | 'global' | 'ai'>('all');
  const [highOnly, setHighOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [showAllBreaking, setShowAllBreaking] = useState(false);
  const [visibleCount, setVisibleCount] = useState(120);

  const feed: NewsItem[] = snapshot?.newsFeed || [];
  const breaking = snapshot?.breakingAlerts || [];
  const quakes = snapshot?.earthquakes || [];
  const weather = snapshot?.lucknowWeather;
  const aqi = snapshot?.lucknowAqi;
  const sources = Object.entries(snapshot?.sourcesOk || {});
  const okCount = snapshot?.sourcesSummary?.ok ?? sources.filter(([, ok]) => ok).length;
  const totalCount = snapshot?.sourcesSummary?.total ?? sources.length;

  const q = query.trim().toLowerCase();
  const filtered = feed.filter((item) => {
    if (bucket !== 'all' && item.bucket !== bucket) return false;
    if (highOnly && item.severity !== 'high') return false;
    if (q) {
      const hay = `${item.title} ${item.source} ${item.summary} ${item.regions.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const aqiInfo = aqi ? aqiLabel(aqi.usAqi) : null;

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">GLOBAL · INDIA · LUCKNOW · AI · CYBER · SPACE RADAR</div>
        <h1>Complete live intelligence across {totalCount || 36} sources</h1>
        <p className="hero-lead">
          Polls BBC World, The Guardian, Al Jazeera, NYT World, France 24, DW, Google News (Geopolitics, Americas/Cuba, Gulf/Asia, Climate, India, Biz/Policy, Lucknow, UP, AI), The Hindu, TOI, NDTV, TechCrunch AI, The Verge AI, WIRED AI, MIT Tech Review, Ars Technica, BleepingComputer, NASA, arXiv (<code>cs.AI</code> + <code>cs.CL</code>), Hacker News, Open-Meteo (7-day Lucknow weather &amp; AQI), USGS, and NOAA SWPC every 4 hours.
        </p>
      </section>

      {/* Lucknow Priority Panel */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2><MapPin size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Lucknow Live Conditions &amp; 7-Day Forecast</h2>
            <p className="section-desc">Primary local focus (26.85°N, 80.95°E) via Open-Meteo weather &amp; air quality feeds.</p>
          </div>
          {snapshot && (
            <span className="status-chip live">
              Updated {formatIstTimestamp(snapshot.updatedAt)}
            </span>
          )}
        </div>

        <div className="grid-4">
          <div className="kpi-card">
            <div className="kpi-label"><CloudRain size={14} color="var(--blue)" /> Lucknow Temp</div>
            <div className="kpi-value">{weather ? `${weather.tempC}°C` : '—'}</div>
            <div className="kpi-sub">
              {weather ? `Feels ${weather.feelsLikeC}°C · Humidity ${weather.humidityPct}%` : 'Awaiting feed'}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label"><Wind size={14} color="var(--coral)" /> Air Quality (US AQI)</div>
            <div className="kpi-value" style={{ color: aqi && aqi.usAqi >= 150 ? 'var(--coral)' : 'var(--text)' }}>
              {aqi ? aqi.usAqi : '—'}
            </div>
            <div className="kpi-sub">
              {aqi && aqiInfo ? (
                <>
                  <span className={`badge ${aqiInfo.badge}`}>{aqiInfo.text}</span> · PM2.5: {aqi.pm25}
                </>
              ) : (
                'Awaiting feed'
              )}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Rain Risk (Today / Next)</div>
            <div className="kpi-value">
              {weather?.daily?.[0]?.rainProbPct ?? '—'}%
            </div>
            <div className="kpi-sub">
              Day after: {weather?.daily?.[1]?.rainProbPct ?? '—'}% · Wind {weather?.windKmh ?? '—'} km/h
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label"><Globe2 size={14} color="var(--teal)" /> Feeds Healthy</div>
            <div className="kpi-value">{totalCount ? `${okCount} / ${totalCount}` : '—'}</div>
            <div className="kpi-sub">{feed.length} deduplicated items · {breaking.length} high alerts</div>
          </div>
        </div>

        {weather?.daily && weather.daily.length > 0 && (
          <div className="grid-4" style={{ marginTop: '0.85rem' }}>
            {weather.daily.map((d) => (
              <div className="card" key={d.date} style={{ padding: '0.78rem 0.92rem' }}>
                <div className="card-meta">
                  <span className="mono">{d.date}</span>
                  <span className={`badge ${(d.rainProbPct || 0) >= 40 ? 'badge-coral' : 'badge-muted'}`}>
                    Rain {d.rainProbPct ?? 0}%
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '1.02rem', color: 'var(--text)' }}>
                  {d.minC ?? '—'}°C – {d.maxC ?? '—'}°C
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* High-Severity Breaking Alerts */}
      {breaking.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2><AlertTriangle size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--coral)' }} />Breaking &amp; High-Severity Alerts ({breaking.length})</h2>
              <p className="section-desc">Automatically surfaced for strikes, war/conflict escalations, airspace halts, cyclones, outages, breaches &amp; major policy alerts.</p>
            </div>
            {breaking.length > 12 && (
              <button className="seg-btn" onClick={() => setShowAllBreaking((v) => !v)}>
                {showAllBreaking ? 'Show Top 12' : `Show All ${breaking.length} Alerts`}
              </button>
            )}
          </div>
          <div className="grid-2">
            {(showAllBreaking ? breaking : breaking.slice(0, 12)).map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="card"
                style={{ textDecoration: 'none', color: 'inherit', borderColor: 'rgba(224, 109, 83, 0.36)' }}
              >
                <div className="card-meta">
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-coral">HIGH ALERT</span>
                    {item.regions.slice(0, 2).map((r) => (
                      <span key={r} className="badge badge-muted">{r}</span>
                    ))}
                  </div>
                  <span className="mono">{item.source}</span>
                </div>
                <h3 style={{ fontSize: '0.96rem', display: 'flex', justifyContent: 'space-between', gap: '0.45rem' }}>
                  <span>{item.title}</span>
                  <ArrowUpRight size={15} style={{ flexShrink: 0, color: 'var(--coral)' }} />
                </h3>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Searchable Complete News Feed */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Complete Multi-Region News Feed ({Math.min(visibleCount, filtered.length)} of {filtered.length} shown)</h2>
            <p className="section-desc">Filter by region or search any keyword (e.g. <code>Cuba</code>, <code>Lucknow</code>, <code>Cyclone</code>, <code>Iran</code>, <code>OpenAI</code>, <code>CVE</code>).</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="filter-row">
            {BUCKET_FILTERS.map((f) => (
              <button
                key={f.id}
                className={`pill-btn ${bucket === f.id ? 'active' : ''}`}
                onClick={() => setBucket(f.id)}
              >
                {f.label}
              </button>
            ))}
            <button
              className={`seg-btn ${highOnly ? 'active' : ''}`}
              onClick={() => setHighOnly((v) => !v)}
            >
              High Alerts Only
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', minWidth: '230px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                type="search"
                className="ctrl-input"
                placeholder="Search Cuba, Iran, AI, cyber..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: '100%', paddingLeft: '2rem' }}
                aria-label="Search all news feeds"
              />
            </div>
            {onSearchGlobal && (
              <button type="button" className="seg-btn active" onClick={() => onSearchGlobal(query.trim() || 'breaking world news')}>
                Live Web / Google Search
              </button>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Region / Bucket</th>
                <th>Headline &amp; Source</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, visibleCount).map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className={`badge ${item.severity === 'high' ? 'badge-coral' : item.severity === 'medium' ? 'badge-amber' : 'badge-muted'}`}>
                      {item.severity.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <span className={`badge ${item.bucket === 'lucknow' ? 'badge-gold' : item.bucket === 'india' ? 'badge-teal' : item.bucket === 'ai' ? 'badge-blue' : 'badge-muted'}`}>
                      {item.regions[0] || item.bucket}
                    </span>
                  </td>
                  <td style={{ maxWidth: '520px' }}>
                    {onOpenNews ? (
                      <button
                        type="button"
                        onClick={() => onOpenNews(item)}
                        style={{ border: 0, background: 'transparent', color: 'var(--text)', fontWeight: 500, textAlign: 'left', padding: 0, cursor: 'pointer', fontSize: 'inherit' }}
                      >
                        {item.title}
                      </button>
                    ) : (
                      <a href={item.url} target="_blank" rel="noreferrer" style={{ color: 'var(--text)', fontWeight: 500 }}>
                        {item.title}
                      </a>
                    )}
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.16rem' }}>
                      {item.source} · <a href={item.url} target="_blank" rel="noreferrer">Original ↗</a>
                    </div>
                  </td>
                  <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>
                    {item.pubDate ? item.pubDate.slice(0, 16) : 'Recent'}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--muted)' }}>
                    No stories match your filter. Try clearing the search box.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > visibleCount && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', marginTop: '0.85rem' }}>
            <button className="seg-btn" onClick={() => setVisibleCount((c) => c + 120)}>
              Load 120 More ({filtered.length - visibleCount} remaining)
            </button>
            <button className="seg-btn active" onClick={() => setVisibleCount(filtered.length)}>
              Show All {filtered.length}
            </button>
          </div>
        )}
      </section>

      {/* Live Global Earthquakes (USGS) */}
      {quakes.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2><Activity size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Global Earthquakes (USGS M4.5+, {quakes.length} logged)</h2>
              <p className="section-desc">Live seismic feed included so natural disasters are never missed.</p>
            </div>
          </div>
          <div className="grid-3">
            {quakes.slice(0, 18).map((qItem) => (
              <a
                key={qItem.id}
                href={qItem.url}
                target="_blank"
                rel="noreferrer"
                className="card"
                style={{ textDecoration: 'none', color: 'inherit', padding: '0.9rem 1rem' }}
              >
                <div className="card-meta">
                  <span className={`badge ${qItem.mag >= 6 ? 'badge-coral' : qItem.mag >= 5 ? 'badge-amber' : 'badge-blue'}`}>
                    M {qItem.mag.toFixed(1)}
                  </span>
                  <span className="mono">{qItem.time.slice(5, 16).replace('T', ' ')}Z</span>
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text)' }}>{qItem.place}</div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 18-Source Live Health Matrix */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Source Health Matrix ({okCount}/{totalCount} Live)</h2>
            <p className="section-desc">Refreshed every 4 hours via GitHub Actions — zero silent feed failures.</p>
          </div>
        </div>
        <div className="grid-4">
          {sources.map(([key, ok]) => (
            <div className="card" key={key} style={{ padding: '0.68rem 0.9rem', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="mono" style={{ fontSize: '0.76rem' }}>{key}</span>
              {ok ? (
                <span className="badge badge-teal"><CheckCircle2 size={11} /> OK</span>
              ) : (
                <span className="badge badge-coral"><XCircle size={11} /> Retry</span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
