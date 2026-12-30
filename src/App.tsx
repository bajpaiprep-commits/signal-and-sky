import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Cpu,
  Crosshair,
  Globe2,
  Moon,
  Orbit,
  Radio,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Sun,
  Telescope,
  Tv,
  X,
} from 'lucide-react';
import { FALLBACK_AI_STORIES, FALLBACK_KP_DATA } from './data/forecastData';
import { CITIES, computeEphemeris } from './lib/ephemeris';
import {
  addDaysIso,
  fetchDailySnapshot,
  fetchLiveAiStories,
  fetchNoaaKpForecast,
  formatIstTimestamp,
  getTodayIstIso,
  isSnapshotFresh,
  type DailyRefreshSnapshot,
  type KpPoint,
  type LiveAiStory,
} from './lib/liveSignals';
import { DailyView } from './components/DailyView';
import { KrrishFutureWall } from './components/KrrishFutureWall';
import { IronManCityHud } from './components/IronManCityHud';
import { KrrishChamberView } from './components/KrrishChamberView';
import { FutureOracleView } from './components/FutureOracleView';
import { WorldRadarView } from './components/WorldRadarView';
import { DigitalView } from './components/DigitalView';
import { AstronomyView } from './components/AstronomyView';
import { AstrologyView } from './components/AstrologyView';
import { AuditView } from './components/AuditView';

type RouteId = 'wall' | 'hud' | 'krrish' | 'daily' | 'oracle' | 'world' | 'digital' | 'astronomy' | 'astrology' | 'audit';

const ROUTES: Array<{ id: RouteId; label: string; icon: typeof Compass }> = [
  { id: 'wall', label: 'Emerald Wall', icon: Tv },
  { id: 'hud', label: 'Iron Man HUD', icon: Crosshair },
  { id: 'krrish', label: 'Krrish Chronos', icon: Orbit },
  { id: 'daily', label: 'For You', icon: Compass },
  { id: 'oracle', label: 'Future Oracle', icon: ScanEye },
  { id: 'world', label: 'World & Lucknow', icon: Globe2 },
  { id: 'digital', label: 'AI & Builders', icon: Cpu },
  { id: 'astronomy', label: 'Astronomy', icon: Telescope },
  { id: 'astrology', label: 'Astrology', icon: Sparkles },
  { id: 'audit', label: 'Audit & Catch-Up', icon: ShieldCheck },
];

const VALID_IDS = new Set<RouteId>(ROUTES.map((r) => r.id));

function parseHashRoute(): { route: RouteId; unknownHash: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (!raw || raw === '') return { route: 'wall', unknownHash: null };
  if (VALID_IDS.has(raw as RouteId)) return { route: raw as RouteId, unknownHash: null };
  return { route: 'wall', unknownHash: raw };
}

export default function App() {
  const todayIso = useMemo(() => getTodayIstIso(), []);
  const tomorrowIso = useMemo(() => addDaysIso(todayIso, 1), [todayIso]);

  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [route, setRoute] = useState<RouteId>(initialRoute.route);
  const [unknownNotice, setUnknownNotice] = useState<string | null>(initialRoute.unknownHash);

  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [cityId, setCityId] = useState<string>(() => {
    try {
      const migrated = localStorage.getItem('ss_city_v2');
      if (migrated) return migrated;
      return 'lucknow';
    } catch {
      return 'lucknow';
    }
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return (localStorage.getItem('ss_theme') as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [kpData, setKpData] = useState<KpPoint[]>(FALLBACK_KP_DATA);
  const [kpLive, setKpLive] = useState(false);
  const [aiStories, setAiStories] = useState<LiveAiStory[]>(FALLBACK_AI_STORIES);
  const [aiLive, setAiLive] = useState(false);
  const [snapshot, setSnapshot] = useState<DailyRefreshSnapshot | null>(null);
  const [snapshotSource, setSnapshotSource] = useState<'github' | 'local' | 'none'>('none');

  const city = useMemo(() => CITIES.find((c) => c.id === cityId) ?? CITIES[0], [cityId]);
  const ephemeris = useMemo(() => computeEphemeris(selectedDate, city), [selectedDate, city]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ss_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('ss_city_v2', cityId);
    } catch {
      // ignore
    }
  }, [cityId]);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      setUnknownNotice(parsed.unknownHash);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    let active = true;
    fetchDailySnapshot().then((res) => {
      if (!active || !res.data) return;
      setSnapshot(res.data);
      setSnapshotSource(res.source);
      if (res.data.noaa?.length) {
        setKpData((prev) => (prev === FALLBACK_KP_DATA ? res.data!.noaa : prev));
      }
      if (res.data.aiStories?.length) {
        setAiStories((prev) => (prev === FALLBACK_AI_STORIES ? res.data!.aiStories : prev));
      }
    });
    fetchNoaaKpForecast().then((res) => {
      if (active && res.live && res.data.length > 0) {
        setKpData(res.data);
        setKpLive(true);
      }
    });
    fetchLiveAiStories().then((res) => {
      if (active && res.live && res.data.length > 0) {
        setAiStories(res.data);
        setAiLive(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const cronFresh = snapshot ? isSnapshotFresh(snapshot.updatedAt, 10) : false;

  const navigate = (target: string) => {
    const id = target as RouteId;
    if (VALID_IDS.has(id)) {
      window.location.hash = `#/${id}`;
      setRoute(id);
      setUnknownNotice(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a
            href="#/daily"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigate('daily');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <img src="/favicon.svg" alt="" width="24" height="24" style={{ display: 'block' }} />
            </span>
            <span>
              Signal &amp; Sky
              <span className="brand-sub">Lucknow · India · Global · AI · Sky</span>
            </span>
          </a>

          <nav className="nav-pills" aria-label="Primary navigation">
            {ROUTES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  className={`nav-btn ${route === item.id ? 'active' : ''}`}
                  onClick={() => navigate(item.id)}
                  aria-current={route === item.id ? 'page' : undefined}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              id="theme-toggle"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={route === 'hud' || route === 'wall' ? { maxWidth: '1440px', paddingTop: '1rem' } : undefined}>
        {unknownNotice && (
          <div className="toast" role="status">
            <span>
              Unknown route <code>#/{unknownNotice}</code> — redirected safely to <strong>Emerald Wall</strong>.
            </span>
            <button className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => setUnknownNotice(null)} aria-label="Dismiss notice">
              <X size={13} />
            </button>
          </div>
        )}

        {/* Shared Date, City & Telemetry Control Strip (hidden in full Movie Mode views) */}
        {route !== 'hud' && route !== 'wall' && (
          <div className="control-strip">
            <div className="control-group">
              <button
                className={`seg-btn ${selectedDate === todayIso ? 'active' : ''}`}
                onClick={() => setSelectedDate(todayIso)}
              >
                Today ({todayIso.slice(5)})
              </button>
              <button
                className={`seg-btn ${selectedDate === tomorrowIso ? 'active' : ''}`}
                onClick={() => setSelectedDate(tomorrowIso)}
              >
                Day After ({tomorrowIso.slice(5)})
              </button>
              <input
                type="date"
                className="ctrl-input"
                aria-label="Pick forecast date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              />
              <select
                className="ctrl-input"
                aria-label="Select city for sunrise and Panchang"
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
              >
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}, {c.country}
                  </option>
                ))}
              </select>
            </div>

            <div className="status-row">
              <span className="status-chip live">
                <Radio size={11} /> EPHEMERIS LIVE
              </span>
              {snapshot?.sourcesSummary && (
                <span className="status-chip live">
                  {snapshot.sourcesSummary.ok}/{snapshot.sourcesSummary.total} FEEDS OK
                </span>
              )}
              <span className={`status-chip ${kpLive || snapshot?.sourcesOk.noaa ? 'live' : 'warn'}`}>
                NOAA {kpLive ? 'LIVE' : snapshot?.sourcesOk.noaa ? '4H' : 'SNAPSHOT'}
              </span>
              {snapshot && (
                <span
                  className={`status-chip ${cronFresh ? 'live' : 'warn'}`}
                  title={`Source: ${snapshotSource} · Scheduled every 4 hours`}
                >
                  CRON {cronFresh ? 'FRESH' : 'STALE'} · {formatIstTimestamp(snapshot.updatedAt)}
                </span>
              )}
            </div>
          </div>
        )}

        {route === 'wall' && (
          <KrrishFutureWall
            snapshot={snapshot}
            ephemeris={ephemeris}
            onSwitchMode={(target) => navigate(target)}
          />
        )}
        {route === 'hud' && (
          <IronManCityHud
            snapshot={snapshot}
            ephemeris={ephemeris}
            onSwitchToKrrish={() => navigate('krrish')}
          />
        )}
        {route === 'daily' && (
          <DailyView
            selectedDate={selectedDate}
            todayIso={todayIso}
            ephemeris={ephemeris}
            kpData={kpData}
            kpLive={kpLive}
            snapshot={snapshot}
            onNavigate={navigate}
          />
        )}
        {route === 'krrish' && <KrrishChamberView snapshot={snapshot} ephemeris={ephemeris} />}
        {route === 'oracle' && <FutureOracleView snapshot={snapshot} ephemeris={ephemeris} />}
        {route === 'world' && <WorldRadarView snapshot={snapshot} />}
        {route === 'digital' && (
          <DigitalView
            aiStories={aiStories}
            aiLive={aiLive}
            aiHeadlines={snapshot?.aiHeadlines || []}
          />
        )}
        {route === 'astronomy' && <AstronomyView ephemeris={ephemeris} kpData={kpData} kpLive={kpLive} />}
        {route === 'astrology' && <AstrologyView ephemeris={ephemeris} kpData={kpData} />}
        {route === 'audit' && <AuditView snapshot={snapshot} />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <strong>Signal &amp; Sky</strong> · Built as a live-computed, AI/digital-first upgrade to{' '}
            <a href="https://world-forecast-six.vercel.app/#/daily" target="_blank" rel="noreferrer">
              world-forecast-six.vercel.app
            </a>
            . Ephemeris computed client-side via <code>astronomy-engine</code>; astrology layers are traditional symbolic interpretations, not financial, medical, or legal advice.
          </div>
          <div className="footer-links">
            <a href="https://github.com/bajpaiprep-commits/signal-and-sky" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://services.swpc.noaa.gov/" target="_blank" rel="noreferrer">NOAA SWPC</a>
            <a href="https://innovateindia.mygov.in/ai-consultation/" target="_blank" rel="noreferrer">MeitY AI Paper</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
