import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { ExternalLink, Moon, Radio, Sun, Compass } from 'lucide-react';
import { SKY_EVENTS_DEC_JAN } from '../data/forecastData';
import { formatDeg, type EphemerisReport } from '../lib/ephemeris';
import { formatReadableDate, type KpPoint } from '../lib/liveSignals';
import { ZodiacWheel } from './ZodiacWheel';

interface AstronomyViewProps {
  ephemeris: EphemerisReport;
  kpData: KpPoint[];
  kpLive: boolean;
}

export function AstronomyView({ ephemeris, kpData, kpLive }: AstronomyViewProps) {
  const [wheelMode, setWheelMode] = useState<'tropical' | 'sidereal'>('tropical');

  const maxKp = kpData.length ? Math.max(...kpData.map((d) => d.kp)) : 0;
  const kpSummary =
    maxKp >= 5 ? 'Geomagnetic Storm Watch (G1+)' : maxKp >= 4 ? 'Unsettled Field' : 'Quiet / Calm (No Storms)';

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">ASTRONOMY &amp; SPACE WEATHER · {ephemeris.city.label.toUpperCase()}</div>
        <h1>Live geocentric ephemeris, lunar cycle &amp; solar activity</h1>
        <p className="hero-lead">
          All planetary longitudes, moon phase, rise/set windows, and retrograde flags are calculated directly in your browser using <code>astronomy-engine</code> for {formatReadableDate(ephemeris.dateIso)} — zero hardcoded astronomy data.
        </p>
      </section>

      {/* Sun/Moon KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label"><Moon size={14} color="var(--gold)" /> Moon Phase</div>
          <div className="kpi-value">{ephemeris.moonIlluminationPct}% lit</div>
          <div className="kpi-sub">{ephemeris.moonPhaseName} · Day {ephemeris.lunarAgeDays}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Sun size={14} color="var(--gold-ink)" /> Sunrise / Sunset</div>
          <div className="kpi-value" style={{ fontSize: '1.22rem', marginTop: '0.25rem' }}>
            {ephemeris.panchang.sunriseLocal}
          </div>
          <div className="kpi-sub">Set {ephemeris.panchang.sunsetLocal} · {ephemeris.panchang.daylightHours}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Compass size={14} color="var(--blue)" /> Moonrise / Moonset</div>
          <div className="kpi-value" style={{ fontSize: '1.22rem', marginTop: '0.25rem' }}>
            {ephemeris.panchang.moonriseLocal}
          </div>
          <div className="kpi-sub">Set {ephemeris.panchang.moonsetLocal} ({ephemeris.city.label})</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Radio size={14} color="var(--teal)" /> Peak Kp Index</div>
          <div className="kpi-value">{maxKp.toFixed(2)}</div>
          <div className="kpi-sub">{kpSummary}</div>
        </div>
      </div>

      {/* Zodiac Wheel + Live Planet Table */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Geocentric Sky Wheel &amp; Planetary Coordinates</h2>
            <p className="section-desc">Click any planet glyph on the wheel to inspect its coordinates, speed, retrograde state, and active aspect chords.</p>
          </div>
          <div className="filter-row">
            <button className={`seg-btn ${wheelMode === 'tropical' ? 'active' : ''}`} onClick={() => setWheelMode('tropical')}>
              Tropical (Western)
            </button>
            <button className={`seg-btn ${wheelMode === 'sidereal' ? 'active' : ''}`} onClick={() => setWheelMode('sidereal')}>
              Sidereal (Lahiri {ephemeris.panchang.ayanamsaDeg}°)
            </button>
          </div>
        </div>

        <div className="wheel-panel">
          <div className="wheel-svg-box">
            <ZodiacWheel planets={ephemeris.planets} aspects={ephemeris.aspects} mode={wheelMode} />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Body</th>
                  <th>Tropical</th>
                  <th>Sidereal (Lahiri)</th>
                  <th>Motion</th>
                  <th>Dist (AU)</th>
                  <th>Mag</th>
                </tr>
              </thead>
              <tbody>
                {ephemeris.planets.map((p) => (
                  <tr key={p.key}>
                    <td style={{ fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap' }}>
                      <span style={{ color: p.color, marginRight: '0.4rem' }}>{p.glyph}</span>
                      {p.name}
                    </td>
                    <td className="mono">{p.tropicalSign} {formatDeg(p.tropicalDeg)}</td>
                    <td className="mono">{p.siderealRashi.split(' ')[0]} {formatDeg(p.siderealDeg)}</td>
                    <td>
                      {p.retrograde ? (
                        <span className="badge badge-coral">Rx {p.speedDegPerDay.toFixed(2)}°/d</span>
                      ) : (
                        <span className="mono">{p.speedDegPerDay >= 0 ? '+' : ''}{p.speedDegPerDay.toFixed(2)}°/d</span>
                      )}
                    </td>
                    <td className="mono">{p.distanceAU !== null ? p.distanceAU.toFixed(3) : '—'}</td>
                    <td className="mono">{p.magnitude !== null ? p.magnitude.toFixed(1) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* NOAA SWPC Space Weather Chart */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>NOAA SWPC Geomagnetic Kp Forecast</h2>
            <p className="section-desc">
              {kpLive
                ? 'Live stream from NOAA Space Weather Prediction Center (services.swpc.noaa.gov).'
                : 'Showing verified Dec 27–29, 2026 NOAA SWPC 3-day outlook (max Kp 3.67, below G1 storm threshold of 5.0).'}
            </p>
          </div>
          <span className={`status-chip ${kpLive ? 'live' : 'warn'}`}>
            <Radio size={12} /> {kpLive ? 'LIVE NOAA SWPC' : 'VERIFIED OUTLOOK'}
          </span>
        </div>

        <div className="chart-box">
          <div className="chart-inner">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpData} margin={{ top: 12, right: 16, left: -16, bottom: 8 }}>
                <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis domain={[0, 6]} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--line-strong)',
                    borderRadius: '10px',
                    color: 'var(--text)',
                    fontSize: '0.82rem',
                  }}
                />
                <ReferenceLine y={5} stroke="#e06d53" strokeDasharray="4 4" label={{ value: 'G1 Storm (5.0)', fill: '#e06d53', fontSize: 11, position: 'insideTopRight' }} />
                <Bar dataKey="kp" name="Planetary Kp" radius={[6, 6, 0, 0]}>
                  {kpData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.kp >= 5 ? '#e06d53' : entry.kp >= 4 ? '#e5983e' : '#2fa89b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Skywatching Calendar */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Night Sky Calendar (27 Dec 2026 – 7 Jan 2027)</h2>
            <p className="section-desc">Cross-referenced against NASA SKYCAL and EarthSky observing guides.</p>
          </div>
        </div>
        <div className="grid-3">
          {SKY_EVENTS_DEC_JAN.map((ev) => (
            <article className="card" key={ev.dateIso}>
              <div className="card-meta">
                <span className="badge badge-gold">{ev.label}</span>
                <a href={ev.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Sky event source ${ev.title}`}>
                  <ExternalLink size={12} />
                </a>
              </div>
              <h3>{ev.title}</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-soft)' }}>{ev.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
