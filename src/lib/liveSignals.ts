export interface KpPoint {
  timeTag: string;
  label: string;
  kp: number;
  status: string;
}

export interface LiveAiStory {
  id: string;
  title: string;
  url: string;
  points: number;
  comments: number;
  createdAt: string;
  author: string;
}

export interface AiHeadline {
  title: string;
  url: string;
  pubDate: string;
  source?: string;
}

export type LucknowCategory =
  | 'infra'
  | 'tenders'
  | 'rules'
  | 'cards'
  | 'vip'
  | 'transit'
  | 'weather'
  | 'health_edu'
  | 'general';

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  bucket: 'global' | 'india' | 'lucknow' | 'ai';
  pubDate: string;
  summary: string;
  severity: 'high' | 'medium' | 'info';
  regions: string[];
  lkoCategory?: LucknowCategory;
}

export interface LucknowWeather {
  tempC: number;
  feelsLikeC: number;
  humidityPct: number;
  windKmh: number;
  weatherCode: number;
  daily: Array<{ date: string; maxC: number | null; minC: number | null; rainProbPct: number | null }>;
  updatedAt: string;
}

export interface LucknowAqi {
  pm25: number;
  pm10: number;
  usAqi: number;
  updatedAt: string;
}

export interface EarthquakeItem {
  id: string;
  mag: number;
  place: string;
  time: string;
  url: string;
  tsunami: boolean;
}

export interface MissedEventItem {
  id: string;
  detectedAt: string;
  title: string;
  domain: string;
  url: string;
  source: string;
  reason: string;
  followUpPrediction: string;
  followUpChancePct: number;
  resolvesOn: string;
}

export interface ForecastFactors {
  science: number;
  ml: number;
  astronomy: number;
  astrology: number;
}

export interface AutoForecastItem {
  id: string;
  domain: string;
  prediction: string;
  chancePct: number;
  resolvesOn: string;
  basis: string;
  criteria: string;
  sourceUrl?: string;
  severity?: 'high' | 'medium' | 'info';
  horizon?: '1d' | '7d' | '30d' | '1y';
  factors?: ForecastFactors;
}

export interface DailyRefreshSnapshot {
  version?: number;
  updatedAt: string;
  todayIst: string;
  dayAfterIst: string;
  scheduleUtc: string;
  sourcesOk: Record<string, boolean>;
  sourcesSummary?: { ok: number; total: number };
  noaa: KpPoint[];
  maxKp: number | null;
  lucknowWeather?: LucknowWeather | null;
  lucknowAqi?: LucknowAqi | null;
  earthquakes?: EarthquakeItem[];
  breakingAlerts?: NewsItem[];
  newsFeed?: NewsItem[];
  globalHeadlines?: NewsItem[];
  indiaHeadlines?: NewsItem[];
  lucknowHeadlines?: NewsItem[];
  govtOpportunities?: NewsItem[];
  aiStories: LiveAiStory[];
  aiHeadlines: AiHeadline[];
  btcUsd: { price: number; change24hPct: number; updatedAt: string } | null;
  autoForecasts: AutoForecastItem[];
  missedEvents?: MissedEventItem[];
  history: Array<{
    dateIst: string;
    updatedAt: string;
    maxKp: number | null;
    aiCount: number;
    alertCount?: number;
    newsCount?: number;
    nakshatra: string;
    tithi: string;
    lucknowTempC?: number | null;
    lucknowAqi?: number | null;
    btcPrice: number | null;
  }>;
}

export const GITHUB_RAW_SNAPSHOT_URL =
  'https://raw.githubusercontent.com/bajpaiprep-commits/signal-and-sky/main/public/data/latest.json';

export function getTodayIstIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function formatReadableDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatIstTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso)) + ' IST';
  } catch {
    return iso;
  }
}

export function isSnapshotFresh(iso: string, maxAgeHours = 26): boolean {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return false;
  return Date.now() - ts <= maxAgeHours * 3600000;
}

export function daysUntil(targetIso: string, fromIso: string): number {
  const [ty, tm, td] = targetIso.split('-').map(Number);
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const t = Date.UTC(ty, tm - 1, td);
  const f = Date.UTC(fy, fm - 1, fd);
  return Math.round((t - f) / 86400000);
}

export function countdownLabel(targetIso: string, fromIso: string): string {
  const diff = daysUntil(targetIso, fromIso);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1) return `${diff} days away`;
  if (diff === -1) return 'Yesterday';
  return `${Math.abs(diff)} days ago`;
}

export function calcBrier(probabilityPct: number, outcome: boolean): number {
  const p = probabilityPct / 100;
  const o = outcome ? 1 : 0;
  return Number(((p - o) ** 2).toFixed(3));
}

export async function fetchDailySnapshot(): Promise<{ data: DailyRefreshSnapshot | null; source: 'github' | 'local' | 'none' }> {
  const bust = Math.floor(Date.now() / 300000); // 5-min cache bust
  const sources: Array<{ url: string; source: 'github' | 'local' }> = [
    { url: `${GITHUB_RAW_SNAPSHOT_URL}?t=${bust}`, source: 'github' },
    { url: `/data/latest.json?t=${bust}`, source: 'local' },
  ];
  for (const s of sources) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(s.url, { signal: controller.signal });
      if (!res.ok) continue;
      const json = (await res.json()) as DailyRefreshSnapshot;
      if (json && json.updatedAt) {
        return { data: json, source: s.source };
      }
    } catch {
      // try next source
    } finally {
      clearTimeout(timeout);
    }
  }
  return { data: null, source: 'none' };
}

export async function fetchNoaaKpForecast(): Promise<{ data: KpPoint[]; live: boolean }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json', {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as Array<unknown>;
    if (!Array.isArray(raw) || raw.length === 0) throw new Error('Empty NOAA payload');

    const normalized: KpPoint[] =
      typeof raw[0] === 'object' && raw[0] !== null && !Array.isArray(raw[0])
        ? (raw as Array<{ time_tag?: string; kp?: number | string; observed?: string }>)
            .map((r) => ({
              timeTag: String(r.time_tag || ''),
              label: String(r.time_tag || '').replace('T', ' ').slice(5, 13) + 'Z',
              kp: Number(r.kp),
              status: String(r.observed || 'predicted'),
            }))
        : (raw.slice(1) as Array<string[]>)
            .filter((r) => Array.isArray(r) && r.length >= 3)
            .map((r) => ({
              timeTag: String(r[0]),
              label: String(r[0]).slice(5, 13).replace(' ', ' · ') + 'Z',
              kp: Number(r[1]),
              status: String(r[2] || 'predicted'),
            }));

    const parsed = normalized.filter((p) => p.timeTag && Number.isFinite(p.kp)).slice(-16);
    if (parsed.length === 0) throw new Error('Empty parsed NOAA payload');
    return { data: parsed, live: true };
  } catch {
    return { data: [], live: false };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchLiveAiStories(): Promise<{ data: LiveAiStory[]; live: boolean }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      'https://hn.algolia.com/api/v1/search_by_date?query=AI%20OR%20LLM%20OR%20agent%20OR%20SaaS&tags=story&numericFilters=points%3E10&hitsPerPage=25',
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      hits?: Array<{
        objectID: string;
        title?: string;
        url?: string;
        points?: number;
        num_comments?: number;
        created_at?: string;
        author?: string;
      }>;
    };
    const stories: LiveAiStory[] = (json.hits || [])
      .filter((h) => h.title)
      .map((h) => ({
        id: h.objectID,
        title: h.title || '',
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        points: h.points || 0,
        comments: h.num_comments || 0,
        createdAt: h.created_at || '',
        author: h.author || 'hn',
      }));
    if (stories.length === 0) throw new Error('No HN stories');
    return { data: stories, live: true };
  } catch {
    return { data: [], live: false };
  } finally {
    clearTimeout(timeout);
  }
}
