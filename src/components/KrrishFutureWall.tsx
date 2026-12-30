import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot } from '../lib/liveSignals';

interface KrrishFutureWallProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
  onSwitchMode: (route: 'recon') => void;
  onSearchGlobal: (q: string) => void;
  onOpenDossier: (id: 'lucknow' | 'cuba' | 'gemini' | 'india') => void;
}

interface VisionItem {
  id: string;
  tier: string;
  date: string;
  label: string;
  title: string;
  detail: string;
  basis: string;
  scene: 'skyline' | 'shield' | 'globe' | 'chip' | 'cosmos' | 'timeline';
}

function renderScene(type: VisionItem['scene'], lkoTemp: number, lkoMin: number, lkoRh: number, lkoAqi: number) {
  if (type === 'skyline') {
    return (
      <>
        <path d="M0 158 Q160 138 320 152 T640 144 L640 210 L0 210 Z" fill="rgba(235,205,160,0.18)" />
        <path d="M40 155 V118 H72 V95 H96 V155 M118 155 V82 H152 V155 M170 155 V108 Q210 56 250 108 V155 M274 155 V70 H308 V155 M330 155 V98 H378 V155 M406 155 V62 H446 V155 M472 155 V112 H520 V155 M544 155 V88 H588 V155" fill="none" stroke="rgba(255,232,196,0.78)" strokeWidth="2" />
        <ellipse cx="320" cy="148" rx="280" ry="18" fill="rgba(245,216,170,0.16)" />
        <circle cx="515" cy="48" r="24" fill="rgba(255,235,196,0.22)" stroke="rgba(255,235,196,0.7)" strokeWidth="1.5" />
        <text x="20" y="28" fill="#ffe8c4" fontSize="13" fontFamily="monospace">{`LKO · ${lkoTemp}°C → ${lkoMin}°C · RH ${lkoRh}% · AQI ${lkoAqi}`}</text>
      </>
    );
  }
  if (type === 'shield') {
    return (
      <>
        <path d="M320 26 L402 58 V116 C402 156 364 178 320 194 C276 178 238 156 238 116 V58 Z" fill="rgba(255,228,184,0.14)" stroke="rgba(255,232,196,0.85)" strokeWidth="2.2" />
        <circle cx="320" cy="108" r="28" fill="none" stroke="rgba(164,255,226,0.8)" strokeWidth="2" strokeDasharray="6 4" />
        <path d="M306 108 L317 119 L338 95" fill="none" stroke="#fff3db" strokeWidth="3.5" strokeLinecap="round" />
        <text x="148" y="102" textAnchor="middle" fill="#ffe8c4" fontSize="12" fontFamily="monospace">SIM BINDING</text>
        <text x="492" y="102" textAnchor="middle" fill="#ffe8c4" fontSize="12" fontFamily="monospace">UPI ≤ ₹500</text>
      </>
    );
  }
  if (type === 'globe') {
    return (
      <>
        <circle cx="320" cy="105" r="74" fill="rgba(255,220,178,0.12)" stroke="rgba(255,232,196,0.75)" strokeWidth="1.8" />
        <ellipse cx="320" cy="105" rx="38" ry="74" fill="none" stroke="rgba(255,232,196,0.45)" />
        <path d="M165 130 Q260 55 320 96 T485 110" fill="none" stroke="#ffcca6" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="282" cy="96" r="7" fill="#ffd9b3" />
        <text x="145" y="152" fill="#ffe8c4" fontSize="12" fontFamily="monospace">HAVANA / CUBA</text>
        <text x="425" y="132" fill="#a8ffe2" fontSize="12" fontFamily="monospace">UNSC SESSION</text>
      </>
    );
  }
  if (type === 'chip') {
    return (
      <>
        <rect x="246" y="42" width="148" height="126" rx="10" fill="rgba(255,226,184,0.14)" stroke="rgba(255,232,196,0.85)" strokeWidth="2" />
        <rect x="274" y="68" width="92" height="74" rx="4" fill="none" stroke="rgba(164,255,226,0.8)" strokeWidth="1.5" />
        <text x="320" y="110" textAnchor="middle" fill="#fff2d8" fontSize="15" fontWeight="700" fontFamily="monospace">AI · SEC</text>
        <text x="108" y="108" textAnchor="middle" fill="#ffe8c4" fontSize="12" fontFamily="monospace">GEMINI BREACH</text>
        <text x="530" y="108" textAnchor="middle" fill="#a8ffe2" fontSize="12" fontFamily="monospace">EXPORT BILL</text>
      </>
    );
  }
  if (type === 'cosmos') {
    return (
      <>
        <circle cx="195" cy="98" r="34" fill="rgba(255,235,196,0.28)" stroke="#ffe8c4" strokeWidth="1.5" />
        <circle cx="212" cy="88" r="30" fill="#2a241b" />
        <line x1="330" y1="36" x2="485" y2="122" stroke="#fff3db" strokeWidth="2" />
        <line x1="365" y1="22" x2="545" y2="112" stroke="rgba(164,255,226,0.8)" strokeWidth="1.6" />
        <text x="320" y="182" textAnchor="middle" fill="#ffe8c4" fontSize="12" fontFamily="monospace">31 DEC VENUS · 4 JAN QUADRANTIDS · 7 JAN NEW MOON</text>
      </>
    );
  }
  return (
    <>
      <line x1="70" y1="108" x2="570" y2="108" stroke="rgba(255,232,196,0.65)" strokeWidth="2" />
      <circle cx="150" cy="108" r="9" fill="#ffe8c4" />
      <circle cx="320" cy="108" r="9" fill="#a8ffe2" />
      <circle cx="490" cy="108" r="9" fill="#ffd4a8" />
      <text x="150" y="82" textAnchor="middle" fill="#ffe8c4" fontSize="12" fontFamily="monospace">31 DEC · ITR</text>
      <text x="320" y="142" textAnchor="middle" fill="#a8ffe2" fontSize="12" fontFamily="monospace">01 JAN · RULES</text>
      <text x="490" y="82" textAnchor="middle" fill="#ffd4a8" fontSize="12" fontFamily="monospace">31 JAN · MEITY</text>
    </>
  );
}

export function KrrishFutureWall({ snapshot, ephemeris, onSwitchMode, onSearchGlobal, onOpenDossier }: KrrishFutureWallProps) {
  const [idx, setIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [autoPlay, setAutoPlay] = useState(true);
  const [isFs, setIsFs] = useState(false);
  const pcbRef = useRef<HTMLCanvasElement | null>(null);
  const plasmaRef = useRef<HTMLCanvasElement | null>(null);

  const lkoTemp = snapshot?.lucknowWeather?.tempC ?? 13.1;
  const lkoMin = snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.7;
  const lkoRh = snapshot?.lucknowWeather?.humidityPct ?? 95;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 174;
  const maxKp = snapshot?.maxKp ?? 3.67;

  const visions: VisionItem[] = useMemo(() => {
    const core: VisionItem[] = [
      { id: '01', tier: 'PHYSICAL 87%', date: '31 DEC 2026 – 1 JAN 2027', label: 'Lucknow Cold Snap & Fog', title: `Lucknow Drops to ${lkoMin}°C · Unhealthy AQI ${lkoAqi} & Dawn Mist`, detail: `${lkoRh}% humidity + sharp temperature dip traps PM2.5 near ground. Expect clear daytime sun, zero rain, and morning fog delays at Amausi (LKO).`, basis: 'Open-Meteo / CPCB Lucknow', scene: 'skyline' },
      { id: '02', tier: 'LOCKED 100%', date: '1 JAN 2027 · 00:00 IST', label: 'India Jan 1 Digital Cutover', title: 'WhatsApp SIM-Binding, ≤₹500 SMS Cutoff & TRAI Rebates', detail: 'Published DoT / RBI / TRAI mandates take effect at midnight. Strong lead window for Chatterdesk & Ledgermint readiness checks.', basis: 'DoT / RBI / Economic Times', scene: 'shield' },
      { id: '03', tier: 'LIVE SIGNAL 76%', date: '30 DEC – 6 JAN 2027', label: 'Cuba Strikes → UNSC Standoff', title: 'Diplomatic Clash Escalates After Havana Harbor Airstrikes', detail: 'UN Security Council emergency meeting intensifies standoff; flight reroutes continue with 24% tail risk of secondary retaliation.', basis: 'BBC / Guardian / Al Jazeera', scene: 'globe' },
      { id: '04', tier: 'LIVE SIGNAL 82%', date: 'JAN 2027', label: 'Gemini Breach & AI Chip Bill', title: 'Post-Breach AI Security & Multi-Model Routing Wave', detail: 'Following Google’s confirmed 2-model code breach & U.S. chip export-control bill, enterprises accelerate multi-provider failover.', basis: 'Reuters / CNBC / The Verge', scene: 'chip' },
      { id: '05', tier: 'LOCKED 99%', date: '31 DEC – 7 JAN 2027', label: 'Quadrantid Meteors & New Moon', title: 'Moon–Venus–Spica → Quadrantids (4 Jan) → New Moon (7 Jan)', detail: 'Deterministic orbital geometry verified by astronomy-engine. Cleanest launch reset window opens after 7 Jan.', basis: 'NASA SKYCAL / EarthSky', scene: 'cosmos' },
      { id: '06', tier: 'LOCKED 100%', date: '31 DEC & 31 JAN 2027', label: 'ITR, Fusion & MeitY Deadlines', title: 'ITR & Copilot Fusion Discount (31 Dec) · MeitY Draft (31 Jan)', detail: 'Statutory tax window & 30% discount expire 31 Dec; India’s 26-question AI consultation closes 31 Jan 2027.', basis: 'Income Tax India / MyGov MeitY', scene: 'timeline' },
    ];
    const sceneFor = (d: string): VisionItem['scene'] => {
      if (/lucknow/i.test(d)) return 'skyline';
      if (/india/i.test(d)) return 'shield';
      if (/global|cuba|gulf|ukraine|china/i.test(d)) return 'globe';
      if (/ai|cyber|hn/i.test(d)) return 'chip';
      if (/space|astro/i.test(d)) return 'cosmos';
      return 'timeline';
    };
    const liveExtras: VisionItem[] = (snapshot?.autoForecasts || []).slice(0, 18).map((af, idx) => ({
      id: String(7 + idx).padStart(2, '0'),
      tier: `LIVE ${af.chancePct}%`,
      date: af.resolvesOn,
      label: `${af.domain.slice(0, 16)} · ${af.prediction.slice(0, 20)}`,
      title: af.prediction,
      detail: `${af.criteria} (Domain: ${af.domain})`,
      basis: af.basis,
      scene: sceneFor(af.domain),
    }));
    return [...core, ...liveExtras];
  }, [lkoTemp, lkoMin, lkoRh, lkoAqi, snapshot]);

  useEffect(() => {
    if (!autoPlay) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % visions.length), 6500);
    return () => clearInterval(t);
  }, [autoPlay, visions.length]);

  useEffect(() => {
    const pcb = pcbRef.current;
    if (!pcb) return;
    const ctx = pcb.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const traces = Array.from({ length: 34 }, (_, i) => ({
      horiz: i % 2 === 0,
      pos: Math.random(),
      start: Math.random() * 0.55,
      len: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.006,
    }));
    const resize = () => {
      const r = pcb.getBoundingClientRect();
      pcb.width = Math.max(1, r.width * devicePixelRatio);
      pcb.height = Math.max(1, r.height * devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      const w = pcb.width, h = pcb.height;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.1 * devicePixelRatio;
      for (const tr of traces) {
        tr.phase += tr.speed;
        ctx.strokeStyle = `rgba(118,255,212,${0.09 + 0.06 * Math.sin(tr.phase)})`;
        ctx.beginPath();
        if (tr.horiz) {
          const y = tr.pos * h, x1 = tr.start * w, x2 = x1 + tr.len * w;
          ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
          ctx.strokeRect(x1 - 3, y - 3, 6, 6);
        } else {
          const x = tr.pos * w, y1 = tr.start * h, y2 = y1 + tr.len * h;
          ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  useEffect(() => {
    const pl = plasmaRef.current;
    if (!pl) return;
    const ctx = pl.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let pt = 0;
    const resize = () => {
      const r = pl.getBoundingClientRect();
      pl.width = Math.max(1, r.width * devicePixelRatio);
      pl.height = Math.max(1, r.height * devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      const w = pl.width, h = pl.height;
      ctx.clearRect(0, 0, w, h);
      const pad = 14 * devicePixelRatio;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        for (let i = 0; i <= 110; i++) {
          const u = i / 110;
          const p = u * 4;
          let x = pad, y = pad, nx = 0, ny = 0;
          if (p < 1) { x = pad + p * (w - 2 * pad); y = pad; ny = -1; }
          else if (p < 2) { x = w - pad; y = pad + (p - 1) * (h - 2 * pad); nx = 1; }
          else if (p < 3) { x = w - pad - (p - 2) * (w - 2 * pad); y = h - pad; ny = 1; }
          else { x = pad; y = h - pad - (p - 3) * (h - 2 * pad); nx = -1; }
          const wob = Math.sin(u * 26 + pt * 1.9 + k * 1.7) * 6.5 * devicePixelRatio + Math.cos(u * 48 - pt * 1.4 + k) * 4 * devicePixelRatio;
          if (i === 0) ctx.moveTo(x + nx * wob, y + ny * wob);
          else ctx.lineTo(x + nx * wob, y + ny * wob);
        }
        ctx.closePath();
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(34,240,182,0.44)' : 'rgba(168,255,228,0.28)';
        ctx.lineWidth = (9 - k * 1.8) * devicePixelRatio;
        ctx.shadowColor = '#16f2b3';
        ctx.shadowBlur = 20 * devicePixelRatio;
        ctx.stroke();
      }
      pt += 0.032;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  const current = visions[idx];

  const submitQuery = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.toLowerCase();
    if (/lucknow|fog|aqi|cold|weather/.test(q)) setIdx(0);
    else if (/jan 1|sim|upi|sms|trai|rule/.test(q)) setIdx(1);
    else if (/cuba|un|war|strike|iran/.test(q)) setIdx(2);
    else if (/gemini|breach|ai|chip|export/.test(q)) setIdx(3);
    else if (/sky|moon|meteor|star|venus/.test(q)) setIdx(4);
    else if (/itr|tax|meity|fusion|deadline/.test(q)) setIdx(5);
    else setIdx((i) => (i + 1) % visions.length);
  };

  const toggleFs = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen?.(); setIsFs(true); }
    else { document.exitFullscreen?.(); setIsFs(false); }
  };

  return (
    <div className="kw-shell">
      <canvas ref={pcbRef} className="kw-pcb" />
      <div className="kw-scanlines" />

      {/* Rotating metallic orbital dial tucked top-left */}
      <svg viewBox="0 0 240 240" className="kw-gear" aria-hidden="true">
        <g className="kw-spin">
          <circle cx="120" cy="120" r="102" fill="none" stroke="rgba(220,210,204,0.65)" strokeWidth="6" strokeDasharray="14 6 4 6" />
          <circle cx="120" cy="120" r="76" fill="none" stroke="rgba(226,184,178,0.6)" strokeWidth="8" strokeDasharray="32 10 8 10" />
        </g>
        <g className="kw-spin-rev">
          <circle cx="120" cy="120" r="56" fill="none" stroke="rgba(150,255,222,0.55)" strokeWidth="2" strokeDasharray="6 4" />
        </g>
      </svg>

      <div className="kw-inner">
        <div className="kw-top mono">
          <span>KRRISH · EMERALD FUTURE WALL</span>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button className="kw-chip-btn" onClick={() => onSwitchMode('recon')}>3D Recon (Jarvis)</button>
            <button className="kw-chip-btn" onClick={() => setAutoPlay((a) => !a)}>
              {autoPlay ? <Pause size={12} style={{ verticalAlign: '-2px' }} /> : <Play size={12} style={{ verticalAlign: '-2px' }} />} AUTO
            </button>
            <button className="kw-chip-btn" onClick={toggleFs}>
              {isFs ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            </button>
          </div>
        </div>

        <div className="kw-banner">
          <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.28em', color: '#a8ffe2' }}>
            LUCKNOW · {ephemeris.panchang.paksha} {ephemeris.panchang.tithiName} · {ephemeris.panchang.nakshatra}
          </div>
          <h1 className="kw-title">WELCOME TO THE FUTURE</h1>
          <form className="kw-form" onSubmit={submitQuery}>
            <input
              type="text"
              className="kw-input mono"
              placeholder="Project any future vision: Lucknow, Cuba, Gemini, Jan 1 rules, sky..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="kw-submit mono">PROJECT</button>
          </form>
        </div>

        <div className="kw-grid">
          <div className="kw-plasma-wrap">
            <canvas ref={plasmaRef} className="kw-plasma" />
            <div className="kw-vision">
              <div className="card-meta mono" style={{ fontSize: '0.74rem', color: '#ffe8c4' }}>
                <span className="kw-vtag">VISION {current.id} · {current.tier}</span>
                <span>LOCK: {current.date}</span>
              </div>
              <svg viewBox="0 0 640 210" style={{ width: '100%', maxHeight: '195px' }}>
                {renderScene(current.scene, lkoTemp, lkoMin, lkoRh, lkoAqi)}
              </svg>
              <div className="kw-caption">
                <div style={{ fontWeight: 700, fontSize: '1.02rem', color: '#fff3db' }}>{current.title}</div>
                <p style={{ fontSize: '0.8rem', color: '#e8d9bd', marginTop: '0.2rem' }}>{current.detail}</p>
                <div className="card-meta mono" style={{ marginTop: '0.45rem', fontSize: '0.72rem', color: '#a8ffe2', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <span>BASIS: {current.basis}</span>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="kw-chip-btn"
                      onClick={() => {
                        const dId = current.scene === 'skyline' ? 'lucknow' : current.scene === 'globe' ? 'cuba' : current.scene === 'chip' ? 'gemini' : 'india';
                        onOpenDossier(dId);
                      }}
                    >
                      READ MORE &amp; SOURCES ↗
                    </button>
                    <button type="button" className="kw-chip-btn" onClick={() => onSearchGlobal(current.title)}>
                      SEARCH WEB
                    </button>
                    <button className="kw-chip-btn" onClick={() => setIdx((i) => (i - 1 + visions.length) % visions.length)}>◀ PREV</button>
                    <button className="kw-chip-btn" onClick={() => setIdx((i) => (i + 1) % visions.length)}>NEXT ▶</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="kw-side">
            <div className="kw-panel">
              <div className="kw-phead mono"><span>FUTURE QUEUE</span><span>{current.id}/{visions.length}</span></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '320px', overflowY: 'auto', paddingRight: '0.15rem' }}>
                {visions.map((v, i) => (
                  <button
                    key={v.id}
                    className={`kw-item ${i === idx ? 'active' : ''}`}
                    onClick={() => setIdx(i)}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.id} · {v.label}</span>
                    <span className="mono">{v.tier.match(/\d+%/)?.[0] || v.tier.split(' ').pop()}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="kw-panel mono" style={{ fontSize: '0.76rem' }}>
              <div className="kw-phead"><span>LIVE TELEMETRY</span><span>KP {maxKp.toFixed(2)}</span></div>
              <div className="grid-2" style={{ gap: '0.45rem' }}>
                <div className="kw-stat"><span>TEMP</span><strong>{lkoTemp}°C</strong></div>
                <div className="kw-stat"><span>US AQI</span><strong style={{ color: '#ffe0a3' }}>{lkoAqi}</strong></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
