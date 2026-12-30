import { useMemo, useState } from 'react';
import {
  Building2,
  Car,
  CloudRain,
  CreditCard,
  ExternalLink,
  FileText,
  MapPin,
  Plane,
  Search,
  ShieldAlert,
  Stethoscope,
  Wind,
} from 'lucide-react';
import { formatIstTimestamp, type DailyRefreshSnapshot, type LucknowCategory, type NewsItem } from '../lib/liveSignals';

interface LucknowViewProps {
  snapshot: DailyRefreshSnapshot | null;
  onOpenNews: (item: NewsItem) => void;
  onSearchGlobal: (q: string) => void;
}

const CAT_META: Array<{ id: 'all' | LucknowCategory; label: string; icon: typeof Building2 }> = [
  { id: 'all', label: 'All Lucknow', icon: MapPin },
  { id: 'infra', label: 'Roads & Infra', icon: Building2 },
  { id: 'tenders', label: 'Tenders & LDA', icon: FileText },
  { id: 'rules', label: 'Traffic, Cars & Rules', icon: Car },
  { id: 'cards', label: 'Cards & Passes', icon: CreditCard },
  { id: 'vip', label: 'VIP & Security', icon: ShieldAlert },
  { id: 'transit', label: 'Airport & Trains', icon: Plane },
  { id: 'weather', label: 'Weather & AQI', icon: CloudRain },
  { id: 'health_edu', label: 'Health, Edu & Biz', icon: Stethoscope },
];

const QUICK_LOOKUPS = [
  'Lucknow LDA tenders e-tender',
  'Lucknow traffic diversion challan rules',
  'Lucknow metro road construction project',
  'Lucknow VIP convoy route advisory',
  'Lucknow Ayushman ration smart card camp',
  'Amausi airport flight fog status',
];

function aqiLabel(aqi: number): { text: string; badge: string } {
  if (aqi <= 50) return { text: 'Good', badge: 'badge-teal' };
  if (aqi <= 100) return { text: 'Moderate', badge: 'badge-blue' };
  if (aqi <= 150) return { text: 'Sensitive', badge: 'badge-amber' };
  return { text: 'Unhealthy', badge: 'badge-coral' };
}

export function LucknowView({ snapshot, onOpenNews, onSearchGlobal }: LucknowViewProps) {
  const [cat, setCat] = useState<'all' | LucknowCategory>('all');
  const [query, setQuery] = useState('');

  const items = snapshot?.lucknowHeadlines || [];
  const weather = snapshot?.lucknowWeather;
  const aqi = snapshot?.lucknowAqi;
  const aqiInfo = aqi ? aqiLabel(aqi.usAqi) : null;

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const it of items) {
      const c = it.lkoCategory || 'general';
      map[c] = (map[c] || 0) + 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (cat !== 'all' && (it.lkoCategory || 'general') !== cat) return false;
      if (q && !`${it.title} ${it.summary} ${it.source}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, cat, query]);

  const lkoPreds = useMemo(
    () => (snapshot?.autoForecasts || []).filter((p) => /lucknow|up|lko|amausi/i.test(`${p.domain} ${p.prediction}`)),
    [snapshot],
  );

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">HYPER-LOCAL COMMAND CENTER · LUCKNOW (26.85°N, 80.95°E)</div>
        <h1>Every Lucknow update — roads, tenders, rules, cards, passes, VIPs &amp; sky</h1>
        <p className="hero-lead">
          Dedicated 8-feed Lucknow &amp; UP monitor so local developments never get buried under global headlines. Click any card to read the full brief &amp; verified sources, or jump straight to live Google search.
        </p>
      </section>

      {/* Live Weather & Air KPIs */}
      <div className="kpi-grid" style={{ marginBottom: '1.2rem' }}>
        <div className="kpi-card">
          <div className="kpi-label"><CloudRain size={14} color="var(--blue)" /> Current Temp</div>
          <div className="kpi-value">{weather ? `${weather.tempC}°C` : '—'}</div>
          <div className="kpi-sub">{weather ? `Feels ${weather.feelsLikeC}°C · RH ${weather.humidityPct}% · Wind ${weather.windKmh} km/h` : 'Awaiting Open-Meteo'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Wind size={14} color="var(--coral)" /> Lucknow US AQI</div>
          <div className="kpi-value" style={{ color: aqi && aqi.usAqi >= 150 ? 'var(--coral)' : 'var(--text)' }}>{aqi ? aqi.usAqi : '—'}</div>
          <div className="kpi-sub">
            {aqi && aqiInfo ? <><span className={`badge ${aqiInfo.badge}`}>{aqiInfo.text}</span> · PM2.5: {aqi.pm25}</> : 'Awaiting AQI'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><MapPin size={14} color="var(--gold)" /> Local Items Tracked</div>
          <div className="kpi-value">{items.length}</div>
          <div className="kpi-sub">{snapshot ? `Refreshed ${formatIstTimestamp(snapshot.updatedAt)}` : 'Every 4 hours'}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><FileText size={14} color="var(--teal)" /> Local Predictions</div>
          <div className="kpi-value">{lkoPreds.length}</div>
          <div className="kpi-sub">Weather, AQI, fog, infra &amp; civic watches</div>
        </div>
      </div>

      {/* 7-Day Lucknow Forecast Strip */}
      {weather?.daily && weather.daily.length > 0 && (
        <section className="section" style={{ marginBottom: '1.25rem' }}>
          <div className="grid-4">
            {weather.daily.map((d) => (
              <div className="card" key={d.date} style={{ padding: '0.72rem 0.9rem' }}>
                <div className="card-meta">
                  <span className="mono">{d.date}</span>
                  <span className={`badge ${(d.rainProbPct || 0) >= 35 ? 'badge-coral' : 'badge-muted'}`}>Rain {d.rainProbPct ?? 0}%</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{d.minC ?? '—'}°C – {d.maxC ?? '—'}°C</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* One-Click Live Lucknow Lookups */}
      <section className="section" style={{ marginBottom: '1.25rem' }}>
        <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.45rem' }}>
          ONE-CLICK LIVE LUCKNOW LOOKUPS (SEARCHES LOCAL FEEDS + WIKIPEDIA + GOOGLE)
        </div>
        <div className="filter-row">
          {QUICK_LOOKUPS.map((lk) => (
            <button key={lk} className="pill-btn" onClick={() => onSearchGlobal(lk)}>
              <Search size={11} style={{ verticalAlign: '-1px', marginRight: '0.28rem' }} /> {lk}
            </button>
          ))}
        </div>
      </section>

      {/* Hyper-Local Category Filter + Feed */}
      <section className="section">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center', marginBottom: '0.9rem' }}>
          <div className="filter-row">
            {CAT_META.map((c) => {
              const Icon = c.icon;
              return (
                <button
                  key={c.id}
                  className={`pill-btn ${cat === c.id ? 'active' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.32rem' }}
                  onClick={() => setCat(c.id)}
                >
                  <Icon size={12} /> {c.label} ({counts[c.id] || 0})
                </button>
              );
            })}
          </div>
          <input
            type="search"
            className="ctrl-input"
            placeholder="Filter Lucknow news..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ minWidth: '210px' }}
          />
        </div>

        <div className="grid-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="card"
              style={{ cursor: 'pointer', borderColor: item.severity === 'high' ? 'rgba(224, 109, 83, 0.48)' : undefined }}
              onClick={() => onOpenNews(item)}
            >
              <div className="card-meta">
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  <span className={`badge ${item.severity === 'high' ? 'badge-coral' : item.severity === 'medium' ? 'badge-amber' : 'badge-gold'}`}>
                    {(item.lkoCategory || 'general').toUpperCase().replace('_', ' / ')}
                  </span>
                </div>
                <span className="mono" style={{ fontSize: '0.7rem' }}>{item.source}</span>
              </div>
              <h3 style={{ fontSize: '0.93rem', lineHeight: 1.38 }}>{item.title}</h3>
              {item.summary && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-soft)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {item.summary}
                </p>
              )}
              <div className="card-meta" style={{ marginTop: 'auto', paddingTop: '0.45rem', borderTop: '1px solid var(--line)', fontSize: '0.72rem' }}>
                <span className="mono">{item.pubDate ? item.pubDate.slice(0, 16) : 'Recent'}</span>
                <span style={{ color: 'var(--gold-ink)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  Read more <ExternalLink size={11} />
                </span>
              </div>
            </article>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '1.6rem' }}>
            <p style={{ color: 'var(--muted)' }}>No Lucknow articles in this category yet. Click below to look it up live on Google.</p>
            <button className="seg-btn active" style={{ marginTop: '0.6rem', alignSelf: 'center' }} onClick={() => onSearchGlobal(`Lucknow ${cat} ${query}`)}>
              Search Live for Lucknow {cat}
            </button>
          </div>
        )}
      </section>

      {/* Local Lucknow Predictions */}
      {lkoPreds.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>Lucknow Active Predictions ({lkoPreds.length})</h2>
              <p className="section-desc">Live forecasts generated from Open-Meteo sensors, AQI, and Lucknow news velocity.</p>
            </div>
          </div>
          <div className="grid-2">
            {lkoPreds.map((p) => (
              <article key={p.id} className="card">
                <div className="card-meta">
                  <span className="badge badge-gold">{p.domain}</span>
                  <span className="mono" style={{ color: 'var(--gold-ink)', fontWeight: 700 }}>{p.chancePct}% · Due {p.resolvesOn}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{p.prediction}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{p.basis}</div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
