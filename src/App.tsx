import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Compass,
  Globe2,
  Landmark,
  MapPin,
  Moon,
  Radio,
  Search,
  Sparkles,
  Sun,
  Tv,
  X,
} from 'lucide-react';
import { FALLBACK_KP_DATA } from './data/forecastData';
import { RECON_DOSSIERS } from './data/predictionLab';
import { CITIES, computeEphemeris } from './lib/ephemeris';
import {
  addDaysIso,
  fetchDailySnapshot,
  fetchNoaaKpForecast,
  formatIstTimestamp,
  getTodayIstIso,
  isSnapshotFresh,
  type DailyRefreshSnapshot,
  type KpPoint,
  type NewsItem,
} from './lib/liveSignals';
import { KrrishFutureWall } from './components/KrrishFutureWall';
import { JarvisReconstructionView } from './components/JarvisReconstructionView';
import { LucknowView } from './components/LucknowView';
import { WorldRadarView } from './components/WorldRadarView';
import { GovtView } from './components/GovtView';
import { PredictionsLabView } from './components/PredictionsLabView';
import { SkyView } from './components/SkyView';
import { SearchDrawer } from './components/SearchDrawer';
import {
  ReaderDrawer,
  dossierToReaderPayload,
  newsItemToReaderPayload,
  type ReaderPayload,
} from './components/ReaderDrawer';

type RouteId = 'wall' | 'recon' | 'lucknow' | 'world' | 'govt' | 'predictions' | 'sky';

const ROUTES: Array<{ id: RouteId; label: string; icon: typeof Compass }> = [
  { id: 'wall', label: 'Emerald Wall', icon: Tv },
  { id: 'recon', label: '3D Recon', icon: Box },
  { id: 'lucknow', label: 'Lucknow', icon: MapPin },
  { id: 'world', label: 'World', icon: Globe2 },
  { id: 'govt', label: 'Govt Pay', icon: Landmark },
  { id: 'predictions', label: 'Predictions', icon: Compass },
  { id: 'sky', label: 'Sky', icon: Sparkles },
];

const VALID_IDS = new Set<RouteId>(ROUTES.map((r) => r.id));

function parseHashRoute(): { route: RouteId; unknownHash: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (!raw || raw === '' || raw === 'hud' || raw === 'krrish') return { route: 'recon', unknownHash: null };
  if (raw === 'grants' || raw === 'idex' || raw === 'railways' || raw === 'government') return { route: 'govt', unknownHash: null };
  if (raw === 'daily' || raw === 'oracle' || raw === 'audit') return { route: 'predictions', unknownHash: null };
  if (raw === 'digital') return { route: 'world', unknownHash: null };
  if (raw === 'astronomy' || raw === 'astrology') return { route: 'sky', unknownHash: null };
  if (VALID_IDS.has(raw as RouteId)) return { route: raw as RouteId, unknownHash: null };
  return { route: 'recon', unknownHash: raw };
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
      return localStorage.getItem('ss_city_v2') || 'lucknow';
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
  const [snapshot, setSnapshot] = useState<DailyRefreshSnapshot | null>(null);
  const [snapshotSource, setSnapshotSource] = useState<'github' | 'local' | 'none'>('none');

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [readerPayload, setReaderPayload] = useState<ReaderPayload | null>(null);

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
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
    };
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
    });
    fetchNoaaKpForecast().then((res) => {
      if (active && res.live && res.data.length > 0) {
        setKpData(res.data);
        setKpLive(true);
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

  const openSearch = (q = '') => {
    setSearchQuery(q);
    setSearchOpen(true);
  };

  const openNews = (item: NewsItem) => {
    setReaderPayload(newsItemToReaderPayload(item, snapshot?.newsFeed || []));
  };

  const openDossier = (id: 'lucknow' | 'cuba' | 'gemini' | 'india') => {
    setReaderPayload(dossierToReaderPayload(RECON_DOSSIERS[id], snapshot?.newsFeed || []));
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a
            href="#/recon"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigate('recon');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <img src="/favicon.svg" alt="" width="24" height="24" style={{ display: 'block' }} />
            </span>
            <span>
              Signal &amp; Sky
              <span className="brand-sub">Lucknow · World · AI · Predictions</span>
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
              id="global-search-btn"
              className="search-pill-btn"
              onClick={() => openSearch('')}
              title="Search all news, predictions, Wikipedia & Google (Ctrl+K)"
              aria-label="Open universal search"
            >
              <Search size={14} />
              <span>Search Anything</span>
            </button>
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

      <main className="container" style={route === 'recon' || route === 'wall' ? { maxWidth: '1440px', paddingTop: '1rem' } : { maxWidth: '1280px' }}>
        {unknownNotice && (
          <div className="toast" role="status">
            <span>
              Unknown route <code>#/{unknownNotice}</code> — redirected safely to <strong>3D Recon</strong>.
            </span>
            <button className="icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => setUnknownNotice(null)} aria-label="Dismiss notice">
              <X size={13} />
            </button>
          </div>
        )}

        {/* Shared Date, City & Telemetry Control Strip (shown on Sky & Predictions) */}
        {(route === 'sky' || route === 'predictions') && (
          <div className="control-strip">
            <div className="control-group">
              <button className={`seg-btn ${selectedDate === todayIso ? 'active' : ''}`} onClick={() => setSelectedDate(todayIso)}>
                Today ({todayIso.slice(5)})
              </button>
              <button className={`seg-btn ${selectedDate === tomorrowIso ? 'active' : ''}`} onClick={() => setSelectedDate(tomorrowIso)}>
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
              {snapshot && (
                <span className={`status-chip ${cronFresh ? 'live' : 'warn'}`} title={`Source: ${snapshotSource} · Every 4h`}>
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
            onSearchGlobal={openSearch}
            onOpenDossier={openDossier}
          />
        )}
        {route === 'recon' && (
          <JarvisReconstructionView
            snapshot={snapshot}
            ephemeris={ephemeris}
            onOpenDossier={openDossier}
            onOpenNews={openNews}
            onSearchGlobal={openSearch}
          />
        )}
        {route === 'lucknow' && (
          <LucknowView
            snapshot={snapshot}
            onOpenNews={openNews}
            onSearchGlobal={openSearch}
          />
        )}
        {route === 'world' && (
          <WorldRadarView snapshot={snapshot} onOpenNews={openNews} onSearchGlobal={openSearch} />
        )}
        {route === 'govt' && (
          <GovtView snapshot={snapshot} onOpenNews={openNews} onSearchGlobal={openSearch} />
        )}
        {route === 'predictions' && (
          <PredictionsLabView
            snapshot={snapshot}
            ephemeris={ephemeris}
            onOpenReader={setReaderPayload}
            onNavigate={navigate}
          />
        )}
        {route === 'sky' && <SkyView ephemeris={ephemeris} kpData={kpData} kpLive={kpLive} />}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <strong>Signal &amp; Sky</strong> · Live multi-factor intelligence across Lucknow, World, AI, Astronomy, Astrology &amp; ML base rates. Ephemeris computed client-side via <code>astronomy-engine</code>.
          </div>
          <div className="footer-links">
            <a href="https://github.com/bajpaiprep-commits/signal-and-sky" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://services.swpc.noaa.gov/" target="_blank" rel="noreferrer">NOAA SWPC</a>
            <a href="https://innovateindia.mygov.in/ai-consultation/" target="_blank" rel="noreferrer">MeitY AI Paper</a>
          </div>
        </div>
      </footer>

      <SearchDrawer
        open={searchOpen}
        initialQuery={searchQuery}
        snapshot={snapshot}
        onClose={() => setSearchOpen(false)}
        onOpenNews={openNews}
      />

      <ReaderDrawer
        payload={readerPayload}
        onClose={() => setReaderPayload(null)}
        onSearch={openSearch}
      />
    </div>
  );
}
