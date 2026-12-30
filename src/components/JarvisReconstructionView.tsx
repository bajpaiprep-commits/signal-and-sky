import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot } from '../lib/liveSignals';

interface JarvisReconstructionViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
}

interface ReconCase {
  id: string;
  tab: string;
  code: string;
  conf: string;
  title: string;
  summary: string;
  stats: Array<[string, string]>;
  evidence: Array<{ tag: string; cls: 'thermal' | 'cyan' | 'amber'; text: string }>;
  action: string;
  buildings: Array<{ x: number; z: number; w: number; d: number; h: number }>;
  hotspots: Array<{ x: number; y: number; z: number; label: string; cls: '' | 'thermal' | 'cyan' }>;
  blastCenter: { x: number; y: number; z: number };
  arcs: Array<{ a: [number, number, number]; b: [number, number, number] }>;
}

export function JarvisReconstructionView({ snapshot, ephemeris }: JarvisReconstructionViewProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showThermal, setShowThermal] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [showTags, setShowTags] = useState(true);
  const [scrubPct, setScrubPct] = useState(35);
  const [isFs, setIsFs] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const tagRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    activeIdx: 0,
    playing: true,
    autoOrbit: true,
    showThermal: true,
    showVectors: true,
    showTags: true,
    timeline: 0.35,
    yaw: -0.58,
    pitch: 0.42,
    zoom: 1.0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const lkoTemp = snapshot?.lucknowWeather?.tempC ?? 12.9;
  const lkoLow = snapshot?.lucknowWeather?.daily?.[2]?.minC ?? snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.9;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 157;
  const lkoPm25 = snapshot?.lucknowAqi?.pm25 ?? 55.5;
  const lkoRh = snapshot?.lucknowWeather?.humidityPct ?? 82;
  const maxKp = snapshot?.maxKp ?? 4.33;

  const cases: ReconCase[] = useMemo(
    () => [
      {
        id: 'lucknow',
        tab: '01 · Lucknow Inversion',
        code: 'CASE FILE · LKO-INV-2026',
        conf: '87%',
        title: 'Lucknow Thermal & AQI Inversion Dome',
        summary: `3D reconstruction of winter air trapping PM2.5 (${lkoPm25}) over Hazratganj, Gomti Nagar & Amausi (LKO) as temps drop ${lkoTemp}°C → ${lkoLow}°C.`,
        stats: [['TEMP NOW', `${lkoTemp}°C`], ['LOW 1 JAN', `${lkoLow}°C`], ['US AQI', `${lkoAqi}`], ['HUMIDITY', `${lkoRh}%`]],
        evidence: [
          { tag: 'SOURCE 01', cls: 'cyan', text: 'Open-Meteo live Lucknow telemetry (26.85°N, 80.95°E): 0% rain.' },
          { tag: 'THERMAL', cls: 'thermal', text: 'Surface cooling creates morning mist/fog dome over Amausi & Charbagh.' },
          { tag: 'COSMIC', cls: 'amber', text: `${ephemeris.panchang.paksha} ${ephemeris.panchang.tithiName} · ${ephemeris.panchang.nakshatra}` },
        ],
        action: 'Check dawn visibility before early flights; schedule outdoor work midday.',
        buildings: [
          { x: -120, z: -40, w: 34, d: 34, h: 72 }, { x: -75, z: 30, w: 42, d: 30, h: 108 },
          { x: -20, z: -15, w: 48, d: 40, h: 132 }, { x: 40, z: -50, w: 36, d: 36, h: 86 },
          { x: 55, z: 25, w: 50, d: 32, h: 118 }, { x: 118, z: -10, w: 38, d: 34, h: 66 },
          { x: -15, z: 72, w: 46, d: 28, h: 58 }, { x: -115, z: 65, w: 44, d: 26, h: 48 },
        ],
        hotspots: [
          { x: -10, y: 80, z: -10, label: `HAZRATGANJ · ${lkoTemp}°C`, cls: '' },
          { x: -115, y: 42, z: 65, label: 'AMAUSI FOG DOME', cls: 'thermal' },
          { x: 55, y: 120, z: 25, label: `PM2.5 PEAK · AQI ${lkoAqi}`, cls: 'cyan' },
        ],
        blastCenter: { x: -15, y: 20, z: 10 },
        arcs: [{ a: [-130, 0, -90], b: [130, 0, 85] }, { a: [-115, 36, 65], b: [-20, 125, -15] }],
      },
      {
        id: 'cuba',
        tab: '02 · Cuba Strike & UNSC',
        code: 'CASE FILE · HAV-STRIKE-1228',
        conf: '76%',
        title: 'Havana Harbor Precision Strike & UN Fallout',
        summary: '3D spatial reconstruction of the 28 Dec Havana Harbor strikes, diplomatic fallout at the UN Security Council, and transatlantic flight detours.',
        stats: [['STRIKE', '28 DEC'], ['AIRSPACE', 'REROUTE'], ['TAIL RISK', '24%'], ['UNSC', 'ACTIVE']],
        evidence: [
          { tag: 'VERIFIED', cls: 'thermal', text: 'Guardian & Al Jazeera (30 Dec): Cuba vows defiance; Germany questions legality.' },
          { tag: 'VECTOR', cls: 'cyan', text: 'Rerouted flights & regional maritime friction persist.' },
          { tag: 'FORECAST', cls: 'amber', text: '58% diplomatic standoff · 18% mediation · 24% secondary escalation.' },
        ],
        action: 'Track follow-up signals automatically via the 4h cron refresh.',
        buildings: [
          { x: -110, z: -30, w: 56, d: 28, h: 42 }, { x: -35, z: -30, w: 46, d: 34, h: 64 },
          { x: 25, z: -25, w: 52, d: 32, h: 52 }, { x: 95, z: -20, w: 40, d: 38, h: 88 },
          { x: -60, z: 50, w: 72, d: 20, h: 28 }, { x: 45, z: 55, w: 68, d: 20, h: 32 },
        ],
        hotspots: [
          { x: 0, y: 78, z: -20, label: 'IMPACT ZONE · HAVANA PORT', cls: 'thermal' },
          { x: 95, y: 98, z: -20, label: 'UNSC / LEGALITY DISPUTE', cls: '' },
          { x: -60, y: 40, z: 50, label: 'AIRSPACE REROUTE', cls: 'cyan' },
        ],
        blastCenter: { x: 0, y: 12, z: -20 },
        arcs: [{ a: [130, 140, -100], b: [0, 35, -20] }, { a: [-130, 95, 70], b: [115, 70, 50] }],
      },
      {
        id: 'gemini',
        tab: '03 · Gemini Code Breach',
        code: 'CASE FILE · AI-SEC-1230',
        conf: '82%',
        title: 'Google Gemini Breach & Chip Export Shockwave',
        summary: 'Datacenter intrusion reconstruction of the theft of code for 2 Gemini models alongside the advancing U.S. AI chip export-control bill.',
        stats: [['MODELS', '2'], ['BILL', 'ADVANCING'], ['NOAA KP', maxKp.toFixed(2)], ['PRIORITY', 'FAILOVER']],
        evidence: [
          { tag: 'BREACH', cls: 'thermal', text: 'Reuters / CNBC: Google confirmed code access involving 2 Gemini models.' },
          { tag: 'POLICY', cls: 'cyan', text: 'Tougher U.S. chip export-control bill advancing without signature.' },
          { tag: 'FORECAST', cls: 'amber', text: 'Multi-provider routing & open-weight fallbacks surge in Jan 2027.' },
        ],
        action: 'Never lock a product to one LLM slug; ship model failover & audit logs.',
        buildings: [
          { x: -110, z: -55, w: 32, d: 32, h: 120 }, { x: -55, z: -55, w: 32, d: 32, h: 138 },
          { x: 0, z: -55, w: 32, d: 32, h: 155 }, { x: 55, z: -55, w: 32, d: 32, h: 132 },
          { x: 110, z: -55, w: 32, d: 32, h: 112 },
          { x: -82, z: 35, w: 38, d: 32, h: 92 }, { x: 0, z: 35, w: 46, d: 36, h: 116 },
          { x: 82, z: 35, w: 38, d: 32, h: 88 },
        ],
        hotspots: [
          { x: 0, y: 162, z: -55, label: 'EXFIL NODE · 2 MODELS', cls: 'thermal' },
          { x: 0, y: 125, z: 35, label: 'MULTI-MODEL SHIELD', cls: 'cyan' },
          { x: 110, y: 120, z: -55, label: 'EXPORT BILL WAVE', cls: '' },
        ],
        blastCenter: { x: 0, y: 90, z: -55 },
        arcs: [{ a: [-130, 120, 80], b: [0, 130, -55] }, { a: [0, 130, -55], b: [130, 60, 60] }],
      },
      {
        id: 'india',
        tab: '04 · India Jan 1 Cutover',
        code: 'CASE FILE · IND-010127',
        conf: '100%',
        title: 'India Digital Network Cutover (1 Jan 2027)',
        summary: 'Structural shift across Indian messaging & banking: WhatsApp SIM-binding, optional ≤₹500 SMS alerts, and TRAI 24h outage rebates.',
        stats: [['CUTOVER', '1 JAN'], ['TRUTH', '100%'], ['SMS CAP', '₹500'], ['MEITY', '31 JAN']],
        evidence: [
          { tag: 'LOCKED', cls: 'cyan', text: 'DoT SIM-binding & RBI bank alert policy effective 1 Jan 2027.' },
          { tag: 'RISK', cls: 'thermal', text: 'Small UPI debits ≤₹500 can slip past users lacking push/email alerts.' },
          { tag: 'UPSIDE', cls: 'amber', text: 'Inbound SME lead window for Chatterdesk & Ledgermint checklists.' },
        ],
        action: 'Verify SIM + 2FA + linked devices; pitch 15-min readiness audits to SMEs.',
        buildings: [
          { x: 0, z: 0, w: 54, d: 54, h: 148 },
          { x: -105, z: -20, w: 38, d: 38, h: 92 }, { x: 105, z: -20, w: 38, d: 38, h: 96 },
          { x: -72, z: 75, w: 36, d: 36, h: 74 }, { x: 72, z: 75, w: 36, d: 36, h: 78 },
          { x: -68, z: -78, w: 34, d: 34, h: 68 }, { x: 68, z: -78, w: 34, d: 34, h: 70 },
        ],
        hotspots: [
          { x: 0, y: 156, z: 0, label: 'DOT SIM-BINDING CORE', cls: '' },
          { x: -105, y: 102, z: -20, label: 'UPI ≤₹500 ALERT GAP', cls: 'thermal' },
          { x: 105, y: 104, z: -20, label: 'TRAI REBATE NODE', cls: 'cyan' },
        ],
        blastCenter: { x: 0, y: 40, z: 0 },
        arcs: [{ a: [-105, 80, -20], b: [0, 120, 0] }, { a: [0, 120, 0], b: [105, 85, -20] }],
      },
    ],
    [lkoTemp, lkoLow, lkoAqi, lkoPm25, lkoRh, maxKp, ephemeris],
  );

  useEffect(() => {
    stateRef.current.activeIdx = activeIdx;
    stateRef.current.playing = playing;
    stateRef.current.autoOrbit = autoOrbit;
    stateRef.current.showThermal = showThermal;
    stateRef.current.showVectors = showVectors;
    stateRef.current.showTags = showTags;
  }, [activeIdx, playing, autoOrbit, showThermal, showVectors, showTags]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const tagEl = tagRef.current;
    if (!canvas || !wrap || !tagEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dust = Array.from({ length: 120 }, () => ({
      x: (Math.random() - 0.5) * 340,
      y: Math.random() * 170,
      z: (Math.random() - 0.5) * 260,
      s: 0.7 + Math.random() * 1.3,
    }));

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, r.width * devicePixelRatio);
      canvas.height = Math.max(1, r.height * devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let lastUi = 0;

    const project = (x: number, y: number, z: number, w: number, h: number) => {
      const st = stateRef.current;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
      const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const rx = x * cy - z * sy;
      const rz1 = x * sy + z * cy;
      const ry = (y - 45) * cp - rz1 * sp;
      const rz = (y - 45) * sp + rz1 * cp;
      const dist = 460 / st.zoom;
      const scale = dist / Math.max(80, dist + rz);
      return {
        sx: w / 2 + rx * scale * devicePixelRatio,
        sy: h * 0.56 - ry * scale * devicePixelRatio,
        scale,
        rz,
      };
    };

    const draw = (now: number) => {
      const st = stateRef.current;
      const c = cases[st.activeIdx] || cases[0];
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (st.autoOrbit && !st.dragging) st.yaw += 0.0028;
      if (st.playing) {
        st.timeline = (st.timeline + 0.0018) % 1;
        if (now - lastUi > 180) {
          setScrubPct(Math.round(st.timeline * 100));
          lastUi = now;
        }
      }

      // Perspective floor grid
      ctx.lineWidth = 0.8 * devicePixelRatio;
      for (let i = -180; i <= 180; i += 30) {
        const a = project(i, 0, -180, w, h), b = project(i, 0, 180, w, h);
        const c1 = project(-180, 0, i, w, h), c2 = project(180, 0, i, w, h);
        ctx.strokeStyle = i === 0 ? 'rgba(108,232,255,0.34)' : 'rgba(255,179,71,0.13)';
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(c1.sx, c1.sy); ctx.lineTo(c2.sx, c2.sy); ctx.stroke();
      }

      // Wireframe 3D boxes
      const sorted = [...c.buildings].sort((a, b) => project(b.x, 0, b.z, w, h).rz - project(a.x, 0, a.z, w, h).rz);
      const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
      for (const b of sorted) {
        const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
        const y1 = b.h * (0.65 + 0.35 * Math.min(1, st.timeline * 1.4));
        const pts = [[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]].map((p) => project(p[0], p[1], p[2], w, h));
        ctx.fillStyle = 'rgba(255,152,42,0.08)';
        ctx.beginPath(); ctx.moveTo(pts[4].sx, pts[4].sy); ctx.lineTo(pts[5].sx, pts[5].sy); ctx.lineTo(pts[6].sx, pts[6].sy); ctx.lineTo(pts[7].sx, pts[7].sy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,96,0.58)';
        ctx.lineWidth = 1.15 * devicePixelRatio;
        ctx.beginPath();
        for (const [i, j] of edges) { ctx.moveTo(pts[i].sx, pts[i].sy); ctx.lineTo(pts[j].sx, pts[j].sy); }
        ctx.stroke();
      }

      // Thermal shockwave / inversion dome
      if (st.showThermal) {
        const bc = project(c.blastCenter.x, c.blastCenter.y, c.blastCenter.z, w, h);
        const maxR = (75 + st.timeline * 135) * bc.scale * devicePixelRatio;
        const glow = ctx.createRadialGradient(bc.sx, bc.sy, 2, bc.sx, bc.sy, maxR);
        glow.addColorStop(0, 'rgba(255,240,200,0.72)');
        glow.addColorStop(0.28, 'rgba(255,118,42,0.34)');
        glow.addColorStop(0.65, 'rgba(255,168,56,0.08)');
        glow.addColorStop(1, 'rgba(255,100,30,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(bc.sx, bc.sy, maxR, 0, Math.PI * 2); ctx.fill();

        for (let ring = 0; ring < 3; ring++) {
          const rad = ((st.timeline * 1.4 + ring * 0.33) % 1) * 165;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
            const p = project(c.blastCenter.x + Math.cos(a) * rad, 4 + ring * 6, c.blastCenter.z + Math.sin(a) * rad, w, h);
            if (a === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.strokeStyle = `rgba(255,${130 + ring * 30},62,${(1 - rad / 165) * 0.75})`;
          ctx.lineWidth = 1.6 * devicePixelRatio;
          ctx.stroke();
        }
      }

      // Vector trajectory arcs
      if (st.showVectors) {
        ctx.setLineDash([6 * devicePixelRatio, 5 * devicePixelRatio]);
        for (const arc of c.arcs) {
          ctx.beginPath();
          for (let t = 0; t <= 1.01; t += 0.05) {
            const p = project(
              arc.a[0] + (arc.b[0] - arc.a[0]) * t,
              arc.a[1] + (arc.b[1] - arc.a[1]) * t + Math.sin(t * Math.PI) * 72,
              arc.a[2] + (arc.b[2] - arc.a[2]) * t,
              w,
              h,
            );
            if (t === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          }
          ctx.strokeStyle = 'rgba(108,232,255,0.82)';
          ctx.lineWidth = 1.8 * devicePixelRatio;
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Dust particles
      ctx.fillStyle = 'rgba(255,214,132,0.52)';
      for (const d of dust) {
        const p = project(d.x, (d.y + st.timeline * 24) % 170, d.z, w, h);
        ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(0.7, d.s * p.scale * devicePixelRatio), 0, Math.PI * 2); ctx.fill();
      }

      // Tethered callout tags
      if (st.showTags) {
        const rect = wrap.getBoundingClientRect();
        let html = '';
        for (const hs of c.hotspots) {
          const p = project(hs.x, hs.y, hs.z, w, h);
          const xCss = (p.sx / w) * rect.width;
          const yCss = (p.sy / h) * rect.height;
          if (xCss > 50 && xCss < rect.width - 50 && yCss > 36 && yCss < rect.height - 20) {
            ctx.strokeStyle = hs.cls === 'thermal' ? 'rgba(255,108,56,0.9)' : hs.cls === 'cyan' ? 'rgba(108,232,255,0.85)' : 'rgba(255,190,96,0.85)';
            ctx.lineWidth = 1.2 * devicePixelRatio;
            ctx.beginPath(); ctx.arc(p.sx, p.sy, 4 * devicePixelRatio, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(p.sx, p.sy); ctx.lineTo(p.sx, p.sy - 26 * devicePixelRatio); ctx.stroke();
            html += `<div class="jr-tag ${hs.cls} mono" style="left:${xCss}px;top:${yCss - 28}px">${hs.label}</div>`;
          }
        }
        tagEl.innerHTML = html;
      } else {
        tagEl.innerHTML = '';
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onDown = (e: PointerEvent) => { stateRef.current.dragging = true; stateRef.current.lastX = e.clientX; stateRef.current.lastY = e.clientY; };
    const onUp = () => { stateRef.current.dragging = false; };
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.dragging) return;
      stateRef.current.yaw += (e.clientX - stateRef.current.lastX) * 0.008;
      stateRef.current.pitch = Math.max(0.12, Math.min(1.15, stateRef.current.pitch + (e.clientY - stateRef.current.lastY) * 0.006));
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stateRef.current.zoom = Math.max(0.62, Math.min(1.75, stateRef.current.zoom - e.deltaY * 0.001));
    };

    wrap.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointermove', onMove);
    wrap.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      wrap.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('wheel', onWheel);
    };
  }, [cases]);

  const current = cases[activeIdx] || cases[0];
  const toggleFs = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen?.(); setIsFs(true); }
    else { document.exitFullscreen?.(); setIsFs(false); }
  };

  return (
    <div className="jr-wrap">
      <div className="jr-top">
        <div>
          <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.2em', color: '#ffb347' }}>
            J.A.R.V.I.S. · 3D VIRTUAL EVENT RECONSTRUCTION (IRON MAN 3 MODE)
          </div>
          <div style={{ fontSize: '0.82rem', color: '#d6d3d1' }}>
            Drag volume to orbit · Scroll to zoom · Scrub timeline backward &amp; forward
          </div>
        </div>
        <button className="seg-btn" onClick={toggleFs}>
          {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
      </div>

      <div className="filter-row">
        {cases.map((cs, i) => (
          <button
            key={cs.id}
            className={`jr-case-btn mono ${i === activeIdx ? 'active' : ''}`}
            onClick={() => { setActiveIdx(i); stateRef.current.timeline = 0.25; setScrubPct(25); }}
          >
            {cs.tab}
          </button>
        ))}
      </div>

      <div className="jr-grid">
        <section className="jr-stage-panel">
          <div className="jr-stage-head mono">
            <span>{current.code}</span>
            <span style={{ color: '#6ce8ff' }}>DRAG TO ORBIT · T={scrubPct}%</span>
          </div>
          <div ref={wrapRef} className="jr-canvas-wrap">
            <canvas ref={canvasRef} className="jr-canvas" />
            <div ref={tagRef} className="jr-tag-layer" />
          </div>
          <div className="jr-scrub-bar">
            <button className="jr-play-btn mono" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={12} style={{ verticalAlign: '-2px' }} /> : <Play size={12} style={{ verticalAlign: '-2px' }} />} {playing ? 'PAUSE' : 'PLAY'}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={scrubPct}
              className="jr-range"
              onChange={(e) => {
                setPlaying(false);
                const val = Number(e.target.value);
                setScrubPct(val);
                stateRef.current.timeline = val / 100;
              }}
              aria-label="Reconstruction timeline"
            />
            <span className="mono" style={{ fontSize: '0.75rem', color: '#ffd580', minWidth: '3ch' }}>{scrubPct}%</span>
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              <button className={`seg-btn ${showThermal ? 'active' : ''}`} onClick={() => setShowThermal((v) => !v)}>THERMAL</button>
              <button className={`seg-btn ${showVectors ? 'active' : ''}`} onClick={() => setShowVectors((v) => !v)}>VECTORS</button>
              <button className={`seg-btn ${showTags ? 'active' : ''}`} onClick={() => setShowTags((v) => !v)}>TAGS</button>
              <button className={`seg-btn ${autoOrbit ? 'active' : ''}`} onClick={() => setAutoOrbit((v) => !v)}>ORBIT</button>
            </div>
          </div>
        </section>

        <aside className="jr-rail">
          <div className="jr-panel">
            <div className="jr-phead mono"><span>BRIEF</span><span style={{ color: '#ffd580' }}>{current.conf}</span></div>
            <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '0.35rem' }}>{current.title}</h3>
            <p style={{ fontSize: '0.8rem', color: '#d6d3d1' }}>{current.summary}</p>
            <div className="grid-2" style={{ gap: '0.45rem', marginTop: '0.6rem' }}>
              {current.stats.map(([k, v]) => (
                <div className="jr-stat" key={k}>
                  <span className="mono">{k}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="jr-panel">
            <div className="jr-phead mono" style={{ color: '#6ce8ff' }}><span>EVIDENCE &amp; TRACE</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {current.evidence.map((e, i) => (
                <div key={i} className={`jr-ev ${e.cls}`}>
                  <div className="mono" style={{ fontSize: '0.68rem', fontWeight: 700 }}>{e.tag}</div>
                  <div style={{ fontSize: '0.78rem', color: '#e7e5e4' }}>{e.text}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="jr-panel">
            <div className="jr-phead mono" style={{ color: '#ff8a5c' }}><span>DIRECTIVE</span></div>
            <p style={{ fontSize: '0.8rem', color: '#f5f5f4' }}>{current.action}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
