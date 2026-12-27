import fs from 'node:fs';
import path from 'node:path';
import * as Astronomy from 'astronomy-engine';

const OUT_PATH = path.resolve('public/data/latest.json');
const TROPICAL_SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'];

const norm = (d) => ((d % 360) + 360) % 360;
const getIstIso = (offsetDays = 0) => {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt);
};

async function safeFetchJson(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'signal-and-sky-bot/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function safeFetchText(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'signal-and-sky-bot/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function decodeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;/g, "'")
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseRssItems(xml, max = 6) {
  const items = [];
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks.slice(0, max)) {
    const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const link = decodeXml((block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pubDate = decodeXml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    if (title && link) items.push({ title, url: link, pubDate });
  }
  return items;
}

function computeDaySky(dateIso) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 1, 45, 0)); // ~07:15 IST sunrise
  const midday = new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
  const ayanamsa = 23.8571 + ((midday.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000 / 365.2425) * (50.290966 / 3600);
  const sunLon = norm(Astronomy.SunPosition(dt).elon);
  const moonLon = norm(Astronomy.EclipticGeoMoon(dt).lon);
  const sidMoon = norm(moonLon - ayanamsa);
  const phase = norm(moonLon - sunLon);
  const tithiIdx = Math.floor(phase / 12);
  const nakIdx = Math.floor(sidMoon / (360 / 27)) % 27;
  const illum = Math.round(Astronomy.Illumination(Astronomy.Body.Moon, midday).phase_fraction * 100);
  const sunTrop = TROPICAL_SIGNS[Math.floor(sunLon / 30) % 12];
  const moonTrop = TROPICAL_SIGNS[Math.floor(moonLon / 30) % 12];
  return {
    dateIso,
    paksha: tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha',
    tithi: TITHIS[tithiIdx],
    nakshatra: NAKSHATRAS[nakIdx],
    moonIllumPct: illum,
    sunSign: sunTrop,
    moonSign: moonTrop,
  };
}

async function main() {
  const updatedAt = new Date().toISOString();
  const todayIst = getIstIso(0);
  const dayAfterIst = getIstIso(1);

  let prev = { history: [] };
  if (fs.existsSync(OUT_PATH)) {
    try {
      prev = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
    } catch {
      prev = { history: [] };
    }
  }

  let noaa = [];
  let maxKp = null;
  let sourcesOk = { noaa: false, hn: false, techcrunch: false, btc: false };

  try {
    const raw = await safeFetchJson('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json');
    if (Array.isArray(raw) && raw.length > 0) {
      const normalized = typeof raw[0] === 'object' && !Array.isArray(raw[0])
        ? raw.map((r) => ({ timeTag: String(r.time_tag || ''), kp: Number(r.kp), status: String(r.observed || 'predicted') }))
        : raw.slice(1).filter((r) => Array.isArray(r) && r.length >= 3).map((r) => ({ timeTag: String(r[0]), kp: Number(r[1]), status: String(r[2] || 'predicted') }));
      noaa = normalized
        .filter((r) => r.timeTag && Number.isFinite(r.kp))
        .slice(-16)
        .map((r) => ({
          timeTag: r.timeTag,
          label: r.timeTag.replace('T', ' ').slice(5, 13) + 'Z',
          kp: r.kp,
          status: r.status,
        }));
      maxKp = noaa.length ? Number(Math.max(...noaa.map((p) => p.kp)).toFixed(2)) : null;
      sourcesOk.noaa = noaa.length > 0;
    }
  } catch (err) {
    console.warn('NOAA fetch failed:', err.message);
  }

  let aiStories = [];
  try {
    const json = await safeFetchJson(
      'https://hn.algolia.com/api/v1/search_by_date?query=AI%20OR%20LLM%20OR%20agent&tags=story&numericFilters=points%3E20&hitsPerPage=8',
    );
    aiStories = (json.hits || [])
      .filter((h) => h.title)
      .map((h) => ({
        id: String(h.objectID),
        title: String(h.title),
        url: String(h.url || `https://news.ycombinator.com/item?id=${h.objectID}`),
        points: Number(h.points || 0),
        comments: Number(h.num_comments || 0),
        createdAt: String(h.created_at || ''),
        author: String(h.author || 'hn'),
      }));
    sourcesOk.hn = aiStories.length > 0;
  } catch (err) {
    console.warn('HN fetch failed:', err.message);
  }

  let aiHeadlines = [];
  try {
    const rss = await safeFetchText('https://techcrunch.com/category/artificial-intelligence/feed/');
    aiHeadlines = parseRssItems(rss, 6);
    sourcesOk.techcrunch = aiHeadlines.length > 0;
  } catch (err) {
    console.warn('TechCrunch RSS fetch failed:', err.message);
  }

  let btcUsd = null;
  try {
    const cg = await safeFetchJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true');
    if (cg?.bitcoin?.usd) {
      btcUsd = {
        price: Number(cg.bitcoin.usd),
        change24hPct: Number((cg.bitcoin.usd_24h_change || 0).toFixed(2)),
        updatedAt,
      };
      sourcesOk.btc = true;
    }
  } catch (err) {
    console.warn('CoinGecko fetch failed:', err.message);
  }

  const skyToday = computeDaySky(todayIst);
  const skyNext = computeDaySky(dayAfterIst);

  const stormRiskPct = maxKp === null ? 15 : maxKp >= 5 ? 70 : maxKp >= 4 ? 38 : 12;
  const topNewsTitle = aiHeadlines[0]?.title || aiStories[0]?.title || 'Active AI agent & model release cycle';

  const autoForecasts = [
    {
      id: `AUTO-KP-${dayAfterIst}`,
      domain: 'Space & Astronomy',
      prediction: `Geomagnetic activity stays below G1 storm (Kp < 5.0) through ${dayAfterIst} UTC.`,
      chancePct: 100 - stormRiskPct,
      resolvesOn: dayAfterIst,
      basis: maxKp !== null ? `NOAA SWPC live forecast peak Kp is ${maxKp}.` : 'Baseline quiet solar cycle outlook.',
      criteria: 'Verified via NOAA SWPC observed planetary Kp archive.',
    },
    {
      id: `AUTO-AI-${dayAfterIst}`,
      domain: 'AI & Models',
      prediction: `AI developer chatter remains centered on "${topNewsTitle.slice(0, 72)}" and agent tooling over the next 24h.`,
      chancePct: 68,
      resolvesOn: dayAfterIst,
      basis: sourcesOk.techcrunch ? 'Lead headline from TechCrunch AI RSS.' : 'Top story from Hacker News Algolia.',
      criteria: 'Appears in next day’s top-10 HN AI / TechCrunch AI pulse.',
    },
  ];

  const existingHistory = Array.isArray(prev.history) ? prev.history : [];
  const filteredHistory = existingHistory.filter((h) => h.dateIst !== todayIst);
  const history = [
    {
      dateIst: todayIst,
      updatedAt,
      maxKp,
      aiCount: aiStories.length + aiHeadlines.length,
      nakshatra: skyToday.nakshatra,
      tithi: `${skyToday.paksha} ${skyToday.tithi}`,
      btcPrice: btcUsd?.price ?? null,
    },
    ...filteredHistory,
  ].slice(0, 30);

  const out = {
    updatedAt,
    todayIst,
    dayAfterIst,
    scheduleUtc: '03:30 UTC daily (09:00 IST)',
    sourcesOk,
    noaa: noaa.length ? noaa : prev.noaa || [],
    maxKp: maxKp ?? prev.maxKp ?? null,
    aiStories: aiStories.length ? aiStories : prev.aiStories || [],
    aiHeadlines: aiHeadlines.length ? aiHeadlines : prev.aiHeadlines || [],
    btcUsd: btcUsd ?? prev.btcUsd ?? null,
    skyToday,
    skyNext,
    autoForecasts,
    history,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + '\n');
  console.log(`Refreshed ${OUT_PATH} for ${todayIst} (NOAA:${sourcesOk.noaa} HN:${sourcesOk.hn} TC:${sourcesOk.techcrunch} BTC:${sourcesOk.btc})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
