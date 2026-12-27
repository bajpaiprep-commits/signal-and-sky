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

export async function fetchNoaaKpForecast(): Promise<{ data: KpPoint[]; live: boolean }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json', {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = (await res.json()) as Array<string[]>;
    // Header row: ["time_tag", "kp", "observed", "noaa_scale"]
    const parsed: KpPoint[] = rows
      .slice(1)
      .filter((r) => r && r.length >= 3)
      .slice(-16)
      .map((r) => {
        const raw = r[0];
        const short = raw.slice(5, 16).replace(' ', ' · ');
        return {
          timeTag: raw,
          label: short,
          kp: Number(r[1]),
          status: r[2] || 'predicted',
        };
      });
    if (parsed.length === 0) throw new Error('Empty NOAA payload');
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
      'https://hn.algolia.com/api/v1/search?query=AI%20OR%20LLM%20OR%20agent&tags=story&numericFilters=points%3E40&hitsPerPage=8',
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
