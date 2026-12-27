import { useEffect, useState } from 'react';
import { Info, SlidersHorizontal, Sparkles } from 'lucide-react';
import { VERIFIED_PANCHANG_OVERLAY, ZODIAC_GUIDANCE_DEC29 } from '../data/forecastData';
import type { EphemerisReport } from '../lib/ephemeris';
import { formatReadableDate, type KpPoint } from '../lib/liveSignals';

interface AstrologyViewProps {
  ephemeris: EphemerisReport;
  kpData: KpPoint[];
}

export function AstrologyView({ ephemeris, kpData }: AstrologyViewProps) {
  const [selectedSign, setSelectedSign] = useState<string>(() => {
    try {
      return localStorage.getItem('ss_sign') || 'Leo';
    } catch {
      return 'Leo';
    }
  });

  // Transparent user-adjustable Multi-Factor Fusion weights
  const [wSky, setWSky] = useState(25);
  const [wSpace, setWSpace] = useState(15);
  const [wAi, setWAi] = useState(30);
  const [wReg, setWReg] = useState(20);
  const [wMarkets, setWMarkets] = useState(10);

  useEffect(() => {
    try {
      localStorage.setItem('ss_sign', selectedSign);
    } catch {
      // ignore storage errors
    }
  }, [selectedSign]);

  const overlay = VERIFIED_PANCHANG_OVERLAY[ephemeris.dateIso];
  const signCard = ZODIAC_GUIDANCE_DEC29.find((z) => z.sign === selectedSign) ?? ZODIAC_GUIDANCE_DEC29[0];

  const maxKp = kpData.length ? Math.max(...kpData.map((k) => k.kp)) : 3.67;
  const spaceCalmScore = Math.max(20, Math.min(100, Math.round(100 - maxKp * 12)));
  const aiMomentumScore = 88; // 44+ confirmed Dec 2026 model launches + multi-agent wave
  const regPressureScore = 62; // Active Jan 1 India rules + MeitY consultation (high urgency, moderate friction)
  const marketCalmScore = 64; // Mild late-Dec pullback, low panic

  const totalW = Math.max(1, wSky + wSpace + wAi + wReg + wMarkets);
  const compositeScore = Math.round(
    (ephemeris.skyRhythmScore * wSky +
      spaceCalmScore * wSpace +
      aiMomentumScore * wAi +
      regPressureScore * wReg +
      marketCalmScore * wMarkets) /
      totalW,
  );

  return (
    <div>
      <section className="hero">
        <div className="eyebrow">ASTROLOGY, PANCHANG &amp; MULTI-FACTOR FUSION</div>
        <h1>Vedic Panchang, Western aspects &amp; transparent signal weighting</h1>
        <p className="hero-lead">
          Combines live astronomical positions computed from <code>astronomy-engine</code> with traditional Jyotish (Lahiri sidereal) Panchang elements and Western planetary aspects for {formatReadableDate(ephemeris.dateIso)} ({ephemeris.city.label}).
        </p>
      </section>

      {/* Honest Epistemic Distinction */}
      <div className="callout info" style={{ marginBottom: '1.6rem' }}>
        <Info size={18} style={{ flexShrink: 0, marginTop: '0.15rem', color: 'var(--blue)' }} />
        <div>
          <div className="callout-title">How to read astronomical vs astrological layers</div>
          <div>
            Planetary longitudes, Moon phases, sunrise/sunset, Tithi angles, and NOAA Kp indices are <strong>measurable physical facts</strong>. Panchang interpretations, Western aspects, and zodiac themes are <strong>traditional symbolic frameworks for timing and reflection</strong> — never scientific certainties or financial advice.
          </div>
        </div>
      </div>

      {/* Live Daily Panchang */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Daily Vedic Panchang (Lahiri Ayanamsa {ephemeris.panchang.ayanamsaDeg}°)</h2>
            <p className="section-desc">Five classical limbs calculated at local sunrise in {ephemeris.city.label} ({ephemeris.city.timeZone}).</p>
          </div>
          <span className={`badge ${ephemeris.panchang.yogaQuality === 'Auspicious' ? 'badge-teal' : 'badge-amber'}`}>
            Yoga: {ephemeris.panchang.yogaQuality}
          </span>
        </div>

        <div className="grid-4">
          <div className="card">
            <div className="kpi-label">Vara (Weekday)</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>{ephemeris.panchang.vara}</div>
            <div className="kpi-sub">Ruler: {ephemeris.panchang.varaRuler}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Tithi &amp; Paksha</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>{ephemeris.panchang.tithiName}</div>
            <div className="kpi-sub">{ephemeris.panchang.paksha} (#{ephemeris.panchang.tithiNumber})</div>
          </div>
          <div className="card">
            <div className="kpi-label">Nakshatra</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--gold-ink)' }}>{ephemeris.panchang.nakshatra}</div>
            <div className="kpi-sub">Pada {ephemeris.panchang.nakshatraPada} · Moon {ephemeris.panchang.moonRashi.split(' ')[0]}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Yoga &amp; Karana</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>{ephemeris.panchang.yoga}</div>
            <div className="kpi-sub">Karana: {ephemeris.panchang.karana}</div>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: '0.9rem' }}>
          <div className="card">
            <div className="card-meta">
              <span className="badge badge-teal">Abhijit Muhurta</span>
              <span className="mono">{ephemeris.city.label}</span>
            </div>
            <div className="kpi-value" style={{ fontSize: '1.3rem', color: 'var(--teal)' }}>
              {overlay && ephemeris.city.id === 'delhi' ? overlay.abhijitDelhi : ephemeris.panchang.abhijitMuhurta}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>
              Midday solar zenith window traditionally favored for launching important work, signing agreements, or decisive outreach.
            </p>
          </div>
          <div className="card">
            <div className="card-meta">
              <span className="badge badge-coral">Rahu Kaal</span>
              <span className="mono">{ephemeris.city.label}</span>
            </div>
            <div className="kpi-value" style={{ fontSize: '1.3rem', color: 'var(--coral)' }}>
              {overlay && ephemeris.city.id === 'delhi' ? overlay.rahuKaalDelhi : ephemeris.panchang.rahuKaal}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>
              {overlay ? overlay.specialNote : 'Traditionally reserved for routine maintenance, cleanup, and review rather than brand-new launches.'}
            </p>
          </div>
        </div>
      </section>

      {/* Western Planetary Aspects */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Active Western Planetary Aspects</h2>
            <p className="section-desc">Calculated directly from tropical ecliptic longitudes and sorted by tightest orb.</p>
          </div>
        </div>
        {ephemeris.aspects.length === 0 ? (
          <div className="card">No major planetary aspects are within tight orb for this date.</div>
        ) : (
          <div className="grid-2">
            {ephemeris.aspects.map((asp, idx) => (
              <div className="card" key={idx}>
                <div className="card-meta">
                  <span className={`badge ${asp.tone === 'harmonic' ? 'badge-teal' : asp.tone === 'dynamic' ? 'badge-coral' : 'badge-blue'}`}>
                    {asp.aspectName} ({asp.angle}°)
                  </span>
                  <span className="mono">Orb {asp.orb.toFixed(2)}°</span>
                </div>
                <h3>{asp.planetA} — {asp.planetB}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-soft)' }}>{asp.note}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Multi-Factor Fusion Model */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2><SlidersHorizontal size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem' }} />Multi-Factor Prediction Readiness Score</h2>
            <p className="section-desc">Adjust the weights below to blend astronomy, space weather, AI momentum, regulatory pressure, and optional markets.</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.73rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>WEIGHTED SCORE</div>
            <div className="kpi-value" style={{ color: 'var(--gold-ink)' }}>{compositeScore} / 100</div>
          </div>
        </div>

        <div className="card" style={{ gap: '0.85rem' }}>
          <div className="slider-row">
            <span>Sky &amp; Panchang Rhythm ({ephemeris.skyRhythmScore})</span>
            <input type="range" min={0} max={50} value={wSky} onChange={(e) => setWSky(Number(e.target.value))} />
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round((wSky / totalW) * 100)}%</span>
          </div>
          <div className="slider-row">
            <span>Space Weather Calm ({spaceCalmScore})</span>
            <input type="range" min={0} max={50} value={wSpace} onChange={(e) => setWSpace(Number(e.target.value))} />
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round((wSpace / totalW) * 100)}%</span>
          </div>
          <div className="slider-row">
            <span>AI &amp; Builder Momentum ({aiMomentumScore})</span>
            <input type="range" min={0} max={50} value={wAi} onChange={(e) => setWAi(Number(e.target.value))} />
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round((wAi / totalW) * 100)}%</span>
          </div>
          <div className="slider-row">
            <span>Regulatory Clarity ({regPressureScore})</span>
            <input type="range" min={0} max={50} value={wReg} onChange={(e) => setWReg(Number(e.target.value))} />
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round((wReg / totalW) * 100)}%</span>
          </div>
          <div className="slider-row">
            <span>Markets Calm (Optional, {marketCalmScore})</span>
            <input type="range" min={0} max={50} value={wMarkets} onChange={(e) => setWMarkets(Number(e.target.value))} />
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round((wMarkets / totalW) * 100)}%</span>
          </div>
          <div className="prob-track" style={{ height: '10px', marginTop: '0.25rem' }}>
            <div className="prob-fill" style={{ width: `${compositeScore}%` }} />
          </div>
        </div>
      </section>

      {/* 12 Signs Daily Guidance (saved in localStorage) */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2><Sparkles size={18} style={{ verticalAlign: '-3px', marginRight: '0.35rem', color: 'var(--gold-ink)' }} />Daily Guidance by Sign (29 Dec Focus)</h2>
            <p className="section-desc">Your chosen sign is remembered locally in your browser. Paired with practical digital/builder actions.</p>
          </div>
        </div>

        <div className="sign-grid">
          {ZODIAC_GUIDANCE_DEC29.map((z) => (
            <button
              key={z.sign}
              className={`sign-btn ${selectedSign === z.sign ? 'active' : ''}`}
              onClick={() => setSelectedSign(z.sign)}
            >
              <span style={{ fontSize: '1.15rem' }}>{z.symbol}</span>
              <span>{z.sign}</span>
            </button>
          ))}
        </div>

        <div className="card">
          <div className="card-meta">
            <span className="badge badge-gold">{signCard.symbol} {signCard.sign} · {signCard.element}</span>
            <span className="mono">Sun–Saturn 90° &amp; Moon in Leo</span>
          </div>
          <h3 style={{ fontSize: '1.2rem' }}>{signCard.themeDec29}</h3>
          <div className="grid-3" style={{ marginTop: '0.35rem' }}>
            <div className="kv-item"><strong>Best window:</strong> {signCard.bestWindow}</div>
            <div className="kv-item"><strong>Watch out for:</strong> {signCard.caution}</div>
            <div className="kv-item"><strong>Builder action:</strong> {signCard.builderAction}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
