import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot } from '../lib/liveSignals';

interface IronManCityHudProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
  onSwitchToKrrish: () => void;
}

type ScanMode = 'thermal' | 'air' | 'transit' | 'threats';

const LANDMARKS = [
  { id: 'LKO-01', name: 'Hazratganj Core', x: 320, y: 240, lat: '26.8467° N', lon: '80.9462° E', desc: 'Central command hub. Metro spine nexus; monitor morning winter haze trapping.' },
  { id: 'LKO-02', name: 'Gomti Nagar', x: 432, y: 244, lat: '26.8495° N', lon: '80.9968° E', desc: 'Eastern IT/residential corridor along the Gomti bank; elevated riverfront mist.' },
  { id: 'LKO-03', name: 'Amausi Airport (LKO)', x: 174, y: 404, lat: '26.7606° N', lon: '80.8893° E', desc: 'Chaudhary Charan Singh Intl. High humidity + low temp raises dawn fog delay odds.' },
  { id: 'LKO-04', name: 'Charbagh Junction', x: 256, y: 312, lat: '26.8318° N', lon: '80.9191° E', desc: 'Northern Railway hub. Track visibility advisories on Delhi–Lucknow corridor.' },
  { id: 'LKO-05', name: 'Bara Imambara', x: 224, y: 196, lat: '26.8693° N', lon: '80.9130° E', desc: 'Old Lucknow heritage district with localized evening PM2.5 density.' },
  { id: 'LKO-06', name: 'Indira Nagar', x: 392, y: 132, lat: '26.8851° N', lon: '80.9981° E', desc: 'Northeast zone near planned UP biotech museum & expanding clinic digitization.' },
  { id: 'LKO-07', name: 'Aliganj Sector', x: 288, y: 122, lat: '26.8982° N', lon: '80.9427° E', desc: 'Northern commercial zone. Calm winter winds keep overnight temperatures crisp.' },
  { id: 'LKO-08', name: 'Vidhan Sabha', x: 304, y: 264, lat: '26.8421° N', lon: '80.9423° E', desc: 'UP state governance core tracking winter advisories & policy updates.' },
];

const THREAT_VECTORS = [
  { label: 'CUBA · 13,900 km', x: 105, y: 158, color: '#ff6b4a' },
  { label: 'IRAN / HORMUZ · 2,950 km', x: 108, y: 288, color: '#f0be4a' },
  { label: 'TONGA M5.3 · 10,800 km', x: 525, y: 365, color: '#26e0f0' },
  { label: 'TAIWAN / CHIPS · 4,100 km', x: 530, y: 146, color: '#3ea6ff' },
];

export function IronManCityHud({ snapshot, ephemeris, onSwitchToKrrish }: IronManCityHudProps) {
  const [mode, setMode] = useState<ScanMode>('thermal');
  const [lockedId, setLockedId] = useState('LKO-01');
  const [sfx, setSfx] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<ScanMode>(mode);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const beep = (freq = 780) => {
    if (!sfx) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioRef.current = audioRef.current || new AC();
      const osc = audioRef.current.createOscillator();
      const gain = audioRef.current.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(audioRef.current.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, audioRef.current.currentTime + 0.06);
      osc.stop(audioRef.current.currentTime + 0.06);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let angle = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, r.width * devicePixelRatio);
      canvas.height = Math.max(1, r.height * devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const rad = Math.min(w, h) * 0.46;
      const m = modeRef.current;
      const rgb = m === 'air' ? '240,190,74' : m === 'threats' ? '255,107,74' : m === 'transit' ? '92,154,214' : '38,224,240';

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = `rgba(${rgb},0.06)`;
      ctx.lineWidth = 1 * devicePixelRatio;
      const step = 34 * devicePixelRatio;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(${rgb},0.02)`);
      grad.addColorStop(1, `rgba(${rgb},0.22)`);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rad, angle - 0.55, angle);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = `rgba(${rgb},0.78)`;
      ctx.lineWidth = 2 * devicePixelRatio;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad);
      ctx.stroke();

      angle += 0.014;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const toggleFs = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFs(true);
    } else {
      document.exitFullscreen?.();
      setIsFs(false);
    }
  };

  const locked = LANDMARKS.find((l) => l.id === lockedId) ?? LANDMARKS[0];
  const wx = snapshot?.lucknowWeather;
  const aqi = snapshot?.lucknowAqi;
  const maxKp = snapshot?.maxKp ?? 3.67;
  const alerts = snapshot?.breakingAlerts?.slice(0, 4) || [];
  const lkoNews = snapshot?.lucknowHeadlines?.slice(0, 3) || [];
  const quakes = snapshot?.earthquakes?.slice(0, 3) || [];

  return (
    <div className="im-hud-wrap">
      {/* HUD Toolbar */}
      <div className="im-toolbar">
        <div>
          <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.18em', color: '#26e0f0' }}>
            J.A.R.V.I.S. TACTICAL CITY SCAN · LUCKNOW (26.8467°N, 80.9462°E)
          </div>
          <div style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
            Click any sector marker to lock reticle · {ephemeris.panchang.paksha} {ephemeris.panchang.tithiName} · {ephemeris.panchang.nakshatra}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button className="seg-btn" onClick={onSwitchToKrrish} style={{ borderColor: '#f0be4a', color: '#f0be4a' }}>
            Switch → Krrish Chronos
          </button>
          <button className="seg-btn" onClick={() => setSfx((v) => !v)} title="Toggle HUD sound effects">
            {sfx ? <Volume2 size={13} style={{ verticalAlign: '-2px', marginRight: '0.25rem' }} /> : <VolumeX size={13} style={{ verticalAlign: '-2px', marginRight: '0.25rem' }} />}
            {sfx ? 'SFX ON' : 'SFX OFF'}
          </button>
          <button className="seg-btn" onClick={toggleFs} title="Toggle fullscreen">
            {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* 3-Column HD Cinema Grid */}
      <div className="im-grid">
        {/* Left Telemetry */}
        <aside className="im-rail">
          <div className="im-panel">
            <div className="im-panel-head">
              <span>ATMOSPHERICS</span>
              <span className="badge badge-teal">LIVE</span>
            </div>
            <div className="grid-2" style={{ gap: '0.5rem' }}>
              <div className="im-stat">
                <div className="mono" style={{ fontSize: '0.68rem', color: '#94a3b8' }}>TEMP</div>
                <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#67f2ff' }}>
                  {wx ? `${wx.tempC}°` : '13.1°'}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Feels {wx?.feelsLikeC ?? 12.2}°C</div>
              </div>
              <div className="im-stat">
                <div className="mono" style={{ fontSize: '0.68rem', color: '#94a3b8' }}>US AQI</div>
                <div className="mono" style={{ fontSize: '1.45rem', fontWeight: 700, color: '#f0be4a' }}>
                  {aqi?.usAqi ?? 174}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#fcd34d' }}>PM2.5: {aqi?.pm25 ?? 79.9}</div>
              </div>
            </div>
            <div className="grid-3" style={{ gap: '0.4rem', marginTop: '0.5rem' }}>
              <div className="im-mini"><span>RH</span><strong>{wx?.humidityPct ?? 95}%</strong></div>
              <div className="im-mini"><span>WIND</span><strong>{wx?.windKmh ?? 11.2}</strong></div>
              <div className="im-mini"><span>KP</span><strong>{maxKp.toFixed(2)}</strong></div>
            </div>
          </div>

          <div className="im-panel">
            <div className="im-panel-head"><span>SCAN MODE</span></div>
            <div className="grid-2" style={{ gap: '0.4rem' }}>
              {(['thermal', 'air', 'transit', 'threats'] as ScanMode[]).map((m) => (
                <button
                  key={m}
                  className={`seg-btn ${mode === m ? 'active' : ''}`}
                  style={mode === m ? { borderColor: '#26e0f0', color: '#67f2ff', background: 'rgba(38,224,240,0.16)' } : undefined}
                  onClick={() => { setMode(m); beep(820); }}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="im-panel" style={{ flex: 1 }}>
            <div className="im-panel-head">
              <span>TARGET LOCK</span>
              <span className="mono" style={{ color: '#f0be4a' }}>{locked.id}</span>
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{locked.name}</div>
            <div className="mono" style={{ fontSize: '0.74rem', color: '#67f2ff', marginTop: '0.15rem' }}>
              {locked.lat} · {locked.lon}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '0.45rem' }}>{locked.desc}</p>
          </div>
        </aside>

        {/* Center Holographic Map */}
        <section className="im-stage">
          <div className="im-stage-top mono">
            <span>LUCKNOW METRO · {mode.toUpperCase()} LAYER</span>
            <span style={{ color: '#26e0f0' }}>RETICLE: {locked.id}</span>
          </div>
          <div className="im-canvas-box">
            <canvas ref={canvasRef} className="im-canvas" />
            <svg viewBox="0 0 640 480" className="im-svg" role="img" aria-label="Iron Man holographic scan of Lucknow">
              <circle cx="320" cy="240" r="215" fill="none" stroke="rgba(38,224,240,0.22)" strokeWidth="1" />
              <circle cx="320" cy="240" r="160" fill="none" stroke="rgba(38,224,240,0.18)" strokeWidth="1" strokeDasharray="5 5" />
              <circle cx="320" cy="240" r="105" fill="none" stroke="rgba(38,224,240,0.24)" strokeWidth="1" />
              <circle cx="320" cy="240" r="48" fill="none" stroke="rgba(38,224,240,0.34)" strokeWidth="1.2" />
              <path
                d="M 118 92 C 165 135, 198 180, 248 188 C 296 196, 325 228, 368 232 C 415 236, 456 268, 522 330"
                fill="none"
                stroke="#26e0f0"
                strokeWidth="5"
                strokeOpacity="0.22"
                strokeLinecap="round"
              />
              <path
                d="M 118 92 C 165 135, 198 180, 248 188 C 296 196, 325 228, 368 232 C 415 236, 456 268, 522 330"
                fill="none"
                stroke="#67f2ff"
                strokeWidth="1.8"
                strokeOpacity="0.9"
                strokeLinecap="round"
              />
              <path d="M 178 408 L 246 334 L 296 276 L 320 240 L 348 182 L 392 128" fill="none" stroke="rgba(240,190,74,0.62)" strokeWidth="1.5" strokeDasharray="4 4" />
              {mode === 'threats' && THREAT_VECTORS.map((tv) => (
                <g key={tv.label}>
                  <line x1="320" y1="240" x2={tv.x} y2={tv.y} stroke={tv.color} strokeWidth="1.6" strokeDasharray="6 4" />
                  <circle cx={tv.x} cy={tv.y} r="5.5" fill={tv.color} />
                  <text x={tv.x} y={tv.y - 10} textAnchor="middle" fill={tv.color} fontSize="11.5" fontFamily="monospace" fontWeight="700">{tv.label}</text>
                </g>
              ))}
              {LANDMARKS.map((lm) => {
                const active = lm.id === lockedId;
                return (
                  <g key={lm.id} onClick={() => { setLockedId(lm.id); beep(920); }} style={{ cursor: 'pointer' }}>
                    <circle cx={lm.x} cy={lm.y} r={active ? 8 : 5.5} fill={active ? '#f0be4a' : '#26e0f0'} stroke="#020813" strokeWidth="1.5" />
                    <text x={lm.x + 11} y={lm.y + 4} fill={active ? '#ffe399' : '#cfefff'} fontSize="12" fontFamily="monospace" fontWeight={active ? 700 : 500}>
                      {lm.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
              <g transform={`translate(${locked.x},${locked.y})`} pointerEvents="none">
                <circle r="24" fill="none" stroke="#f0be4a" strokeWidth="1.6" strokeDasharray="10 6" className="im-reticle-spin" />
                <line x1="-30" y1="0" x2="-16" y2="0" stroke="#f0be4a" strokeWidth="1.8" />
                <line x1="16" y1="0" x2="30" y2="0" stroke="#f0be4a" strokeWidth="1.8" />
                <line x1="0" y1="-30" x2="0" y2="-16" stroke="#f0be4a" strokeWidth="1.8" />
                <line x1="0" y1="16" x2="0" y2="30" stroke="#f0be4a" strokeWidth="1.8" />
              </g>
            </svg>
          </div>
          <div className="im-strip">
            {LANDMARKS.map((lm) => (
              <button
                key={lm.id}
                className={`seg-btn ${lm.id === lockedId ? 'active' : ''}`}
                onClick={() => { setLockedId(lm.id); beep(920); }}
              >
                {lm.id} · {lm.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </section>

        {/* Right Global Alerts & Local Intel */}
        <aside className="im-rail">
          <div className="im-panel">
            <div className="im-panel-head">
              <span style={{ color: '#ff8a70' }}>GLOBAL THREAT FEED</span>
              <span className="badge badge-coral">ACTIVE</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {alerts.map((a) => (
                <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="im-alert-card">
                  <div className="mono" style={{ fontSize: '0.68rem', color: '#ff8a70' }}>{a.regions[0] || 'GLOBAL'} · {a.source}</div>
                  <div style={{ fontSize: '0.78rem', color: '#f1f5f9', lineHeight: 1.32 }}>{a.title}</div>
                </a>
              ))}
            </div>
          </div>

          <div className="im-panel">
            <div className="im-panel-head"><span style={{ color: '#f0be4a' }}>LUCKNOW INTEL</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {lkoNews.map((n) => (
                <a key={n.id} href={n.url} target="_blank" rel="noreferrer" className="im-alert-card" style={{ borderColor: 'rgba(240,190,74,0.28)' }}>
                  <div style={{ fontSize: '0.78rem', color: '#e2e8f0', lineHeight: 1.3 }}>▸ {n.title}</div>
                </a>
              ))}
            </div>
          </div>

          <div className="im-panel">
            <div className="im-panel-head"><span>USGS SEISMIC 24H</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.76rem' }} className="mono">
              {quakes.map((q) => (
                <div key={q.id} style={{ color: '#cbd5e1' }}>M{q.mag.toFixed(1)} · {q.place}</div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
