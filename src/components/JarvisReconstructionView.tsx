import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { EphemerisReport } from '../lib/ephemeris';
import type { DailyRefreshSnapshot, NewsItem } from '../lib/liveSignals';
import { buildReconScene, type BuiltScene3D } from '../lib/reconScenes3d';

interface JarvisReconstructionViewProps {
  snapshot: DailyRefreshSnapshot | null;
  ephemeris: EphemerisReport;
  onOpenDossier: (id: 'lucknow' | 'cuba' | 'gemini' | 'india') => void;
  onOpenNews: (item: NewsItem) => void;
  onSearchGlobal: (q: string) => void;
}

interface ReconCaseMeta {
  id: 'lucknow' | 'cuba' | 'gemini' | 'india';
  tab: string;
  code: string;
  conf: string;
  title: string;
  summary: string;
  stats: Array<[string, string]>;
  evidence: Array<{ tag: string; cls: 'thermal' | 'cyan' | 'amber'; text: string }>;
  action: string;
}

const DEFAULT_CAM_POS = new THREE.Vector3(16, 12.5, 19);
const DEFAULT_TARGET = new THREE.Vector3(0, 2.2, 0);

export function JarvisReconstructionView({ snapshot, ephemeris, onOpenDossier, onOpenNews, onSearchGlobal }: JarvisReconstructionViewProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showThermal, setShowThermal] = useState(true);
  const [showVectors, setShowVectors] = useState(true);
  const [showTags, setShowTags] = useState(true);
  const [scrubPct, setScrubPct] = useState(35);
  const [camHud, setCamHud] = useState({ zoomPct: 100, az: 40, el: 28 });
  const [isFs, setIsFs] = useState(false);
  const [intelTab, setIntelTab] = useState<'predictions' | 'breaking' | 'lucknow' | 'india' | 'global' | 'ai'>('predictions');
  const [intelQuery, setIntelQuery] = useState('');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const tagLayerRef = useRef<HTMLDivElement | null>(null);
  const svgLinesRef = useRef<SVGSVGElement | null>(null);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const builtRef = useRef<BuiltScene3D | null>(null);

  const flagsRef = useRef({
    playing: true,
    autoOrbit: true,
    showThermal: true,
    showVectors: true,
    showTags: true,
    timeline: 0.35,
  });

  const lkoTemp = snapshot?.lucknowWeather?.tempC ?? 11.8;
  const lkoLow = snapshot?.lucknowWeather?.daily?.[2]?.minC ?? snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.9;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 157;
  const lkoPm25 = snapshot?.lucknowAqi?.pm25 ?? 63.3;
  const lkoRh = snapshot?.lucknowWeather?.humidityPct ?? 84;
  const maxKp = snapshot?.maxKp ?? 4.33;

  const cases: ReconCaseMeta[] = useMemo(
    () => [
      {
        id: 'lucknow',
        tab: '01 · Lucknow Clean 3D',
        code: 'CASE FILE · LKO-CITY-2026',
        conf: '87%',
        title: 'Lucknow 3D City Model (Clean View)',
        summary: `Clean architectural model of Gomti River, bridges, Bara Imambara / Vidhan Sabha, Charbagh Rail Hub, Hazratganj/Gomti Nagar skyline & Amausi (LKO) airport (PM2.5 ${lkoPm25}, ${lkoTemp}°C → ${lkoLow}°C).`,
        stats: [['TEMP NOW', `${lkoTemp}°C`], ['LOW 1 JAN', `${lkoLow}°C`], ['US AQI', `${lkoAqi}`], ['HUMIDITY', `${lkoRh}%`]],
        evidence: [
          { tag: 'OPEN-METEO', cls: 'cyan', text: 'Live Lucknow sensor (26.85°N, 80.95°E): 7-day forecast active.' },
          { tag: 'CLEAN 3D', cls: 'amber', text: 'Yellow dome overlay removed — toggle MIST below if desired.' },
          { tag: 'PANCHANG', cls: 'amber', text: `${ephemeris.panchang.paksha} ${ephemeris.panchang.tithiName} · ${ephemeris.panchang.nakshatra}` },
        ],
        action: 'Click "Read Full Brief & Sources" below for Lucknow tenders, rules, cards, passes, flights & live Google search.',
      },
      {
        id: 'cuba',
        tab: '02 · USA ↔ Cuba Strike',
        code: 'CASE FILE · USA-CUBA-1228',
        conf: '76%',
        title: 'USA (Florida) → Havana Harbor Strike Theater',
        summary: 'Full geographic 3D theater showing Florida coast, Miami/Homestead, Key West (90 mi north), offshore U.S. Carrier Group, Straits of Florida & the ENTIRE island of Cuba (Havana Harbor, Santiago, Guantánamo).',
        stats: [['STRIKE', '28 DEC'], ['THEATER', 'USA–CUBA'], ['TAIL RISK', '24%'], ['UNSC', 'ACTIVE']],
        evidence: [
          { tag: 'VERIFIED', cls: 'thermal', text: '28 Dec U.S. airstrikes hit Havana Harbor naval/shipyard sites.' },
          { tag: 'VECTOR', cls: 'cyan', text: 'Schematic strike arcs from Key West / Carrier Group + UNSC arc north.' },
          { tag: 'FORECAST', cls: 'amber', text: '58% standoff · 18% CARICOM mediation · 24% secondary escalation.' },
        ],
        action: 'Zoom out to see Florida + full Cuba together, or click "Read Full Brief & Sources" for verified reporting.',
      },
      {
        id: 'gemini',
        tab: '03 · Gemini Code Breach',
        code: 'CASE FILE · AI-SEC-1230',
        conf: '82%',
        title: 'Google Gemini Breach & Chip Export Shockwave',
        summary: '3D datacenter reconstruction featuring 8 illuminated blade rack towers, 2 cooling towers, rotating neural gimbal core & intrusion/exfiltration beams.',
        stats: [['MODELS', '2'], ['BILL', 'ADVANCING'], ['NOAA KP', maxKp.toFixed(2)], ['PRIORITY', 'FAILOVER']],
        evidence: [
          { tag: 'BREACH', cls: 'thermal', text: 'Reuters / CNBC: Google confirmed code access involving 2 Gemini models.' },
          { tag: 'POLICY', cls: 'cyan', text: 'Tougher U.S. chip export-control bill advancing without signature.' },
          { tag: 'FORECAST', cls: 'amber', text: 'Multi-provider model routing & open-weight fallbacks surge in Jan 2027.' },
        ],
        action: 'Zoom straight into the rotating neural core; never lock a SaaS product to a single LLM slug.',
      },
      {
        id: 'india',
        tab: '04 · India Jan 1 Cutover',
        code: 'CASE FILE · IND-010127',
        conf: '100%',
        title: 'India Digital Network Cutover (1 Jan 2027)',
        summary: '3D sovereign network model: central DoT hub dome, rotating cryptographic firewall rings & 6 radial banking/telecom lattice towers linked by fiber arcs.',
        stats: [['CUTOVER', '1 JAN'], ['TRUTH', '100%'], ['SMS CAP', '₹500'], ['MEITY', '31 JAN']],
        evidence: [
          { tag: 'LOCKED', cls: 'cyan', text: 'DoT SIM-binding & RBI ≤₹500 alert policy effective 1 Jan 2027.' },
          { tag: 'RISK', cls: 'thermal', text: 'Small UPI debits can slip past users lacking push/email alerts.' },
          { tag: 'UPSIDE', cls: 'amber', text: 'Strong SME lead window for Chatterdesk & Ledgermint checklists.' },
        ],
        action: 'Check active SIM + 2FA + linked devices ahead of midnight 31 Dec cutover.',
      },
    ],
    [lkoTemp, lkoLow, lkoAqi, lkoPm25, lkoRh, maxKp, ephemeris],
  );

  useEffect(() => {
    flagsRef.current.playing = playing;
    flagsRef.current.autoOrbit = autoOrbit;
    flagsRef.current.showThermal = showThermal;
    flagsRef.current.showVectors = showVectors;
    flagsRef.current.showTags = showTags;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoOrbit;
    }
  }, [playing, autoOrbit, showThermal, showVectors, showTags]);

  // Initialize Three.js WebGL renderer & OrbitControls once
  useEffect(() => {
    const mount = mountRef.current;
    const tagEl = tagLayerRef.current;
    const svgEl = svgLinesRef.current;
    if (!mount || !tagEl || !svgEl) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080b, 0.018);
    sceneRef.current = scene;

    const w = Math.max(1, mount.clientWidth);
    const h = Math.max(1, mount.clientHeight);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 180);
    camera.position.copy(DEFAULT_CAM_POS);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enableZoom = true;
    controls.zoomSpeed = 1.1;
    controls.enablePan = true;
    controls.minDistance = 7.5;
    controls.maxDistance = 68;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = flagsRef.current.autoOrbit;
    controls.autoRotateSpeed = 0.85;
    controls.update();
    controlsRef.current = controls;

    // Studio holographic lighting
    scene.add(new THREE.AmbientLight(0xffcf86, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffd28a, 1.3);
    keyLight.position.set(16, 22, 12);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x56e4ff, 0.9);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    const resize = () => {
      if (!mount) return;
      const nw = Math.max(1, mount.clientWidth);
      const nh = Math.max(1, mount.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    let raf = 0;
    let lastHud = 0;

    const animate = (now: number) => {
      const elapsed = clock.getElapsedTime();
      const fl = flagsRef.current;

      if (fl.playing) {
        fl.timeline = (fl.timeline + 0.0014) % 1;
      }
      if (builtRef.current) {
        builtRef.current.update(fl.timeline, elapsed, fl.showThermal, fl.showVectors);
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected non-overlapping 2D callout tags + SVG leader lines
      const cw = mount.clientWidth;
      const ch = mount.clientHeight;
      if (fl.showTags && builtRef.current) {
        const rawPins: Array<{ ax: number; ay: number; tx: number; ty: number; label: string; cls: string }> = [];
        for (const hs of builtRef.current.hotspots) {
          tmpVec.copy(hs.pos).project(camera);
          if (tmpVec.z < -1 || tmpVec.z > 1) continue;
          const ax = (tmpVec.x * 0.5 + 0.5) * cw;
          const ay = (-tmpVec.y * 0.5 + 0.5) * ch;
          if (ax < 24 || ax > cw - 24 || ay < 24 || ay > ch - 24) continue;
          rawPins.push({ ax, ay, tx: ax, ty: Math.max(26, ay - 36), label: hs.label, cls: hs.cls });
        }

        // Sort top-to-bottom and resolve vertical overlaps cleanly
        rawPins.sort((a, b) => a.ty - b.ty);
        for (let i = 1; i < rawPins.length; i++) {
          const prev = rawPins[i - 1];
          const curr = rawPins[i];
          if (Math.abs(curr.tx - prev.tx) < 150 && curr.ty - prev.ty < 30) {
            curr.ty = prev.ty + 32;
          }
        }

        // Keep clamped within viewport
        for (const p of rawPins) {
          p.tx = Math.max(90, Math.min(cw - 90, p.tx));
          p.ty = Math.max(28, Math.min(ch - 32, p.ty));
        }

        tagEl.innerHTML = rawPins
          .map((p) => `<div class="jr-tag ${p.cls} mono" style="left:${p.tx}px;top:${p.ty}px">${p.label}</div>`)
          .join('');
        svgEl.innerHTML = rawPins
          .map((p) => {
            const stroke = p.cls === 'thermal' ? '#ff6c38' : p.cls === 'cyan' ? '#56e4ff' : '#ffd580';
            return `<circle cx="${p.ax}" cy="${p.ay}" r="3.5" fill="${stroke}"/><polyline points="${p.ax},${p.ay} ${p.tx},${p.ty}" fill="none" stroke="${stroke}" stroke-opacity="0.78" stroke-width="1.2"/>`;
          })
          .join('');
      } else {
        tagEl.innerHTML = '';
        svgEl.innerHTML = '';
      }

      if (now - lastHud > 180) {
        const dist = camera.position.distanceTo(controls.target);
        const defaultDist = DEFAULT_CAM_POS.distanceTo(DEFAULT_TARGET);
        const zoomPct = Math.round((defaultDist / Math.max(1, dist)) * 100);
        const offset = camera.position.clone().sub(controls.target);
        const az = Math.round((Math.atan2(offset.x, offset.z) * 180) / Math.PI);
        const el = Math.round((Math.asin(Math.max(-1, Math.min(1, offset.y / Math.max(0.01, dist)))) * 180) / Math.PI);
        setCamHud({ zoomPct, az, el });
        if (fl.playing) setScrubPct(Math.round(fl.timeline * 100));
        lastHud = now;
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap 3D model when active case or live Lucknow telemetry changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (builtRef.current) {
      scene.remove(builtRef.current.group);
    }
    const c = cases[activeIdx] || cases[0];
    const built = buildReconScene(c.id, { lkoTemp, lkoAqi, maxKp });
    builtRef.current = built;
    scene.add(built.group);
    if (built.recommendedCam && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...built.recommendedCam.pos);
      controlsRef.current.target.set(...built.recommendedCam.target);
      controlsRef.current.update();
    }
  }, [activeIdx, cases, lkoTemp, lkoAqi, maxKp]);

  const zoomBy = (factor: number) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const dir = camera.position.clone().sub(controls.target);
    const nextLen = Math.max(7.5, Math.min(68, dir.length() * factor));
    dir.setLength(nextLen);
    camera.position.copy(controls.target).add(dir);
    controls.update();
  };

  const setPresetCamera = (preset: 'iso' | 'top' | 'side') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const rec = builtRef.current?.recommendedCam;
    if (rec) {
      controls.target.set(rec.target[0], rec.target[1], rec.target[2]);
    } else {
      controls.target.copy(DEFAULT_TARGET);
    }
    if (preset === 'iso') {
      if (rec) camera.position.set(rec.pos[0], rec.pos[1], rec.pos[2]);
      else camera.position.copy(DEFAULT_CAM_POS);
    }
    if (preset === 'top') camera.position.set(0.1, 38, 0.1);
    if (preset === 'side') camera.position.set(32, 5.5, 0.1);
    controls.update();
  };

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
            J.A.R.V.I.S. · TRUE 3D WEBGL RECONSTRUCTION (IRON MAN 3 MODE)
          </div>
          <div style={{ fontSize: '0.82rem', color: '#d6d3d1' }}>
            Left-drag to orbit 360° · Scroll / pinch or +/− to zoom · Right-drag to pan
          </div>
        </div>
        <button className="seg-btn" onClick={toggleFs} aria-label="Toggle fullscreen">
          {isFs ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
      </div>

      <div className="filter-row">
        {cases.map((cs, i) => (
          <button
            key={cs.id}
            className={`jr-case-btn mono ${i === activeIdx ? 'active' : ''}`}
            onClick={() => {
              setActiveIdx(i);
              flagsRef.current.timeline = 0.25;
              setScrubPct(25);
              setPresetCamera('iso');
            }}
          >
            {cs.tab}
          </button>
        ))}
      </div>

      <div className="jr-grid">
        <section className="jr-stage-panel">
          <div className="jr-stage-head mono">
            <span>{current.code}</span>
            <span style={{ color: '#6ce8ff' }}>
              ZOOM {camHud.zoomPct}% · AZ {camHud.az}° · EL {camHud.el}°
            </span>
          </div>

          <div className="jr-canvas-wrap" style={{ minHeight: '490px' }}>
            <div ref={mountRef} className="jr-canvas" />
            <svg ref={svgLinesRef} className="jr-tag-layer" style={{ width: '100%', height: '100%' }} />
            <div ref={tagLayerRef} className="jr-tag-layer" />

            {/* Explicit Floating Zoom & Camera Angle Controls */}
            <div className="jr-cam-controls mono">
              <button type="button" onClick={() => zoomBy(0.76)} title="Zoom In" aria-label="Zoom In">
                <ZoomIn size={14} /> In
              </button>
              <button type="button" onClick={() => zoomBy(1.32)} title="Zoom Out" aria-label="Zoom Out">
                <ZoomOut size={14} /> Out
              </button>
              <button type="button" onClick={() => setPresetCamera('iso')} title="Reset Isometric View" aria-label="Reset View">
                <RotateCcw size={13} /> Reset
              </button>
              <button type="button" onClick={() => setPresetCamera('top')} title="Top-Down View">
                Top
              </button>
              <button type="button" onClick={() => setPresetCamera('side')} title="Side Elevation View">
                Side
              </button>
            </div>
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
                flagsRef.current.timeline = val / 100;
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
            <div className="jr-phead mono" style={{ color: '#ff8a5c' }}><span>DIRECTIVE &amp; SOURCES</span></div>
            <p style={{ fontSize: '0.8rem', color: '#f5f5f4', marginBottom: '0.6rem' }}>{current.action}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <button
                type="button"
                className="jr-play-btn mono"
                style={{ width: '100%', padding: '0.46rem 0.65rem' }}
                onClick={() => onOpenDossier(current.id)}
              >
                READ FULL BRIEF &amp; SOURCES ↗
              </button>
              <button
                type="button"
                className="jr-case-btn mono"
                style={{ width: '100%' }}
                onClick={() => onSearchGlobal(current.title)}
              >
                SEARCH LIVE NEWS &amp; GOOGLE
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Live Predictions & Multi-Region News Matrix right below the 3D stage */}
      <section className="jr-intel-dock">
        <div className="jr-intel-head">
          <div>
            <div className="mono" style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: '#ffb347' }}>
              LIVE INTELLIGENCE &amp; PREDICTIONS MATRIX · {snapshot?.sourcesSummary ? `${snapshot.sourcesSummary.ok}/${snapshot.sourcesSummary.total}` : '34/36'} FEEDS
            </div>
            <div style={{ fontSize: '0.8rem', color: '#d6d3d1' }}>
              <strong style={{ color: '#6ce8ff' }}>{snapshot?.autoForecasts?.length ?? 0}</strong> live predictions ·{' '}
              <strong style={{ color: '#ff8a5c' }}>{snapshot?.breakingAlerts?.length ?? 0}</strong> high-severity alerts ·{' '}
              <strong style={{ color: '#fde68a' }}>{snapshot?.newsFeed?.length ?? 0}</strong> deduplicated news stories
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            {([
              ['predictions', `Predictions (${snapshot?.autoForecasts?.length ?? 0})`],
              ['breaking', `Breaking (${snapshot?.breakingAlerts?.length ?? 0})`],
              ['lucknow', `Lucknow (${snapshot?.lucknowHeadlines?.length ?? 0})`],
              ['india', `India (${snapshot?.indiaHeadlines?.length ?? 0})`],
              ['global', `Global (${snapshot?.globalHeadlines?.length ?? 0})`],
              ['ai', `AI & Cyber (${snapshot?.aiHeadlines?.length ?? 0})`],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                className={`jr-case-btn mono ${intelTab === id ? 'active' : ''}`}
                style={{ padding: '0.32rem 0.62rem', fontSize: '0.7rem' }}
                onClick={() => setIntelTab(id)}
              >
                {label}
              </button>
            ))}
            <input
              type="search"
              className="ctrl-input mono"
              placeholder="Filter..."
              value={intelQuery}
              onChange={(e) => setIntelQuery(e.target.value)}
              style={{ width: '150px', fontSize: '0.74rem', padding: '0.3rem 0.55rem' }}
            />
          </div>
        </div>

        <div className="jr-intel-grid" key={intelTab}>
          {intelTab === 'predictions'
            ? (snapshot?.autoForecasts || [])
                .filter((p) => {
                  const q = intelQuery.trim().toLowerCase();
                  return !q || `${p.domain} ${p.prediction} ${p.basis}`.toLowerCase().includes(q);
                })
                .map((p) => (
                  <div key={p.id} className={`jr-intel-card pred ${p.severity === 'high' ? 'high' : ''}`}>
                    <div className="card-meta mono" style={{ fontSize: '0.67rem' }}>
                      <span style={{ color: '#6ce8ff' }}>{p.domain}</span>
                      <span style={{ color: '#fde68a', fontWeight: 700 }}>{p.chancePct}%</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fafaf9', lineHeight: 1.35 }}>
                      {p.prediction}
                    </div>
                    <div className="mono" style={{ fontSize: '0.67rem', color: '#a8a29e', marginTop: 'auto', display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                      <span>Due {p.resolvesOn}</span>
                      {p.sourceUrl ? (
                        <a href={p.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#fbbf24' }}>Source ↗</a>
                      ) : (
                        <span>{p.basis.slice(0, 28)}</span>
                      )}
                    </div>
                  </div>
                ))
            : ((intelTab === 'breaking'
                ? snapshot?.breakingAlerts
                : intelTab === 'lucknow'
                  ? snapshot?.lucknowHeadlines
                  : intelTab === 'india'
                    ? snapshot?.indiaHeadlines
                    : intelTab === 'global'
                      ? snapshot?.globalHeadlines
                      : (snapshot?.newsFeed || []).filter((n) => n.bucket === 'ai')) || [])
                .filter((n) => {
                  const q = intelQuery.trim().toLowerCase();
                  return !q || `${n.title} ${n.source} ${n.regions.join(' ')}`.toLowerCase().includes(q);
                })
                .map((n) => (
                  <article
                    key={n.id}
                    className={`jr-intel-card ${n.severity === 'high' ? 'high' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onOpenNews(n)}
                  >
                    <div className="card-meta mono" style={{ fontSize: '0.67rem' }}>
                      <span style={{ color: n.severity === 'high' ? '#ff8a5c' : '#fde68a' }}>
                        {n.severity.toUpperCase()} · {n.regions[0] || n.bucket}
                      </span>
                      <span style={{ color: '#a8a29e' }}>{n.source}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fafaf9', lineHeight: 1.35 }}>
                      {n.title}
                    </div>
                    <div className="mono" style={{ fontSize: '0.66rem', color: '#fbbf24', marginTop: 'auto', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#a8a29e' }}>{n.pubDate ? n.pubDate.slice(0, 16) : 'Recent'}</span>
                      <span>Read more ↗</span>
                    </div>
                  </article>
                ))}
        </div>
      </section>
    </div>
  );
}
