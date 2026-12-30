import fs from 'node:fs';
import path from 'node:path';
import * as Astronomy from 'astronomy-engine';

const OUT_PATH = path.resolve('public/data/latest.json');
const TROPICAL_SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'];

const HIGH_ALERT_RE = /\b(strike|strikes|airstrike|airstrikes|attack|attacked|missile|missiles|bomb|bombed|war|invasion|coup|assassination|nuclear|blockade|emergency|earthquake|tsunami|cyclone|hurricane|flood|explosion|hijack|shutdown|outage|breach|ransomware|zero-day|martial law|evacuation|cancelled flights|halts flights|airspace|red alert|orange alert|heatwave|cold wave)\b/i;
const MED_ALERT_RE = /\b(alert|warning|sanction|sanctions|tariff|tariffs|protest|tension|deploy|warship|drone|fog|aqi|smog|severe|disruption|delay|launch|releases|released|announces|announced|preview|open[- ]weights|law|bill|consultation|rule|deadline|ban|rbi|meity|cert-in|trai|upi|aadhaar|lucknow|uttar pradesh|cuba|iran|hormuz|gaza|israel|ukraine|russia|taiwan|china|pakistan)\b/i;

const REGION_RULES = [
  { tag: 'Lucknow / UP', re: /\b(lucknow|uttar pradesh|lko|amausi|gomti|yogi|up govt|awadh|kanpur|varanasi|ayodhya|noida)\b/i },
  { tag: 'Cuba', re: /\b(cuba|havana|diaz-canel|díaz-canel|caribbean)\b/i },
  { tag: 'Gulf / Iran', re: /\b(iran|hormuz|tehran|israel|gaza|lebanon|hezbollah|yemen|houthi|red sea|iraq|gulf|tanker|ukmto)\b/i },
  { tag: 'Ukraine / Russia', re: /\b(ukraine|kyiv|russia|moscow|putin|zelensky)\b/i },
  { tag: 'India', re: /\b(india|indian|delhi|mumbai|bengaluru|modi|parliament|rbi|meity|isro|sebi|trai|upi|aadhaar|cert-in)\b/i },
  { tag: 'China / US', re: /\b(china|beijing|taiwan|trump|white house|pentagon|faa|congress|sanctions|tariff)\b/i },
  { tag: 'AI Industry', re: /\b(openai|anthropic|claude|gemini|chatgpt|gpt-|llm|mistral|meta ai|deepseek|nvidia|hugging face|agent|mcp|ai model|artificial intelligence|qwen|minimax|arxiv)\b/i },
];

const norm = (d) => ((d % 360) + 360) % 360;
const getIstIso = (offsetDays = 0) => {
  const dt = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt);
};

async function safeFetchJson(url, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'signal-and-sky-bot/2.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function safeFetchText(url, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'signal-and-sky-bot/2.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function decodeXml(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;|&#x27;/g, "'")
    .replace(/&#8211;|&#8212;/g, '–')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseFeed(xml, source, bucket, max = 10) {
  const items = [];
  // Support RSS <item> AND Atom <entry>
  const rssBlocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const atomBlocks = rssBlocks.length === 0 ? xml.match(/<entry[\s\S]*?<\/entry>/gi) || [] : [];
  const blocks = rssBlocks.length > 0 ? rssBlocks : atomBlocks;

  for (const block of blocks.slice(0, max)) {
    const title = decodeXml((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
    let url = decodeXml((block.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
    if (!url) {
      url = decodeXml((block.match(/<link[^>]*href=["']([^"']+)["']/i) || [])[1] || '');
    }
    const pubDate = decodeXml(
      (block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) ||
        block.match(/<published[^>]*>([\s\S]*?)<\/published>/i) ||
        block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i) ||
        [])[1] || '',
    );
    const summary = decodeXml(
      (block.match(/<description[^>]*>([\s\S]*?)<\/description>/i) ||
        block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i) ||
        [])[1] || '',
    ).slice(0, 220);

    if (!title || !url) continue;
    const textForTag = `${title} ${summary}`;
    const regions = REGION_RULES.filter((r) => r.re.test(textForTag)).map((r) => r.tag);
    const severity = HIGH_ALERT_RE.test(textForTag) ? 'high' : MED_ALERT_RE.test(textForTag) ? 'medium' : 'info';

    items.push({
      id: `${bucket}-${Buffer.from(`${title.slice(0, 60)}`).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(0, 14)}`,
      title,
      url,
      source,
      bucket,
      pubDate,
      summary,
      severity,
      regions: regions.length ? regions : [bucket === 'global' ? 'Global' : bucket === 'india' ? 'India' : bucket === 'lucknow' ? 'Lucknow / UP' : 'AI Industry'],
    });
  }
  return items;
}

function dedupeNews(items) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    const key = it.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  // Sort high severity first, then newest timestamp if parseable
  return out.sort((a, b) => {
    const sevRank = { high: 0, medium: 1, info: 2 };
    if (sevRank[a.severity] !== sevRank[b.severity]) return sevRank[a.severity] - sevRank[b.severity];
    const ta = Date.parse(a.pubDate) || 0;
    const tb = Date.parse(b.pubDate) || 0;
    return tb - ta;
  });
}

function computeDaySky(dateIso) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 1, 30, 0)); // ~07:00 IST sunrise in Lucknow
  const midday = new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
  const ayanamsa = 23.8571 + ((midday.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000 / 365.2425) * (50.290966 / 3600);
  const sunLon = norm(Astronomy.SunPosition(dt).elon);
  const moonLon = norm(Astronomy.EclipticGeoMoon(dt).lon);
  const sidMoon = norm(moonLon - ayanamsa);
  const phase = norm(moonLon - sunLon);
  const tithiIdx = Math.floor(phase / 12);
  const nakIdx = Math.floor(sidMoon / (360 / 27)) % 27;
  const illum = Math.round(Astronomy.Illumination(Astronomy.Body.Moon, midday).phase_fraction * 100);
  return {
    dateIso,
    paksha: tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha',
    tithi: TITHIS[tithiIdx],
    nakshatra: NAKSHATRAS[nakIdx],
    moonIllumPct: illum,
    sunSign: TROPICAL_SIGNS[Math.floor(sunLon / 30) % 12],
    moonSign: TROPICAL_SIGNS[Math.floor(moonLon / 30) % 12],
  };
}

function matchesPriorForecast(headline, priorForecasts) {
  const words = headline.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !['with', 'that', 'this', 'from', 'have', 'says', 'amid', 'over', 'after', 'into', 'will', 'live', 'news', 'updates', 'india', 'world'].includes(w));
  for (const f of priorForecasts) {
    const fText = `${f.prediction} ${f.basis} ${f.domain}`.toLowerCase();
    const overlap = words.filter((w) => fText.includes(w));
    if (overlap.length >= 2) return true;
  }
  return false;
}

function makeKeywords(text) {
  return [...new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !['says', 'amid', 'over', 'from', 'after', 'live', 'news', 'with', 'that', 'this', 'updates', 'will'].includes(w)))].slice(0, 5);
}

async function main() {
  const updatedAt = new Date().toISOString();
  const todayIst = getIstIso(0);
  const dayAfterIst = getIstIso(1);

  let prev = { history: [], missedEvents: [], autoForecasts: [] };
  if (fs.existsSync(OUT_PATH)) {
    try {
      prev = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
    } catch {
      prev = { history: [], missedEvents: [], autoForecasts: [] };
    }
  }

  const sourcesOk = {};
  const feedResults = [];

  // 1. RSS & Atom feeds (Global, Geopolitics, India, Lucknow, AI Industry, arXiv)
  const rssSpecs = [
    { key: 'bbc_world', name: 'BBC World', bucket: 'global', max: 10, url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { key: 'guardian_world', name: 'The Guardian World', bucket: 'global', max: 10, url: 'https://www.theguardian.com/world/rss' },
    { key: 'aljazeera', name: 'Al Jazeera', bucket: 'global', max: 10, url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    { key: 'gnews_geo', name: 'Google News Geopolitics', bucket: 'global', max: 12, url: 'https://news.google.com/rss/search?q=geopolitics+OR+war+OR+strike+OR+missile+OR+Cuba+OR+Iran+OR+Hormuz&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_india', name: 'Google News India', bucket: 'india', max: 12, url: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'the_hindu', name: 'The Hindu National', bucket: 'india', max: 10, url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
    { key: 'gnews_lucknow', name: 'Lucknow News', bucket: 'lucknow', max: 12, url: 'https://news.google.com/rss/search?q=Lucknow&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_up', name: 'Uttar Pradesh News', bucket: 'lucknow', max: 10, url: 'https://news.google.com/rss/search?q=%22Uttar+Pradesh%22+Lucknow+policy+OR+weather+OR+AQI+OR+alert&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'techcrunch_ai', name: 'TechCrunch AI', bucket: 'ai', max: 8, url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
    { key: 'verge_ai', name: 'The Verge AI', bucket: 'ai', max: 8, url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
    { key: 'gnews_ai', name: 'Google News AI Industry', bucket: 'ai', max: 12, url: 'https://news.google.com/rss/search?q=OpenAI+OR+Anthropic+OR+Gemini+OR+%22AI+model%22+OR+Nvidia+AI+OR+MeitY+AI&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'arxiv_ai', name: 'arXiv cs.AI', bucket: 'ai', max: 6, url: 'https://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=6' },
  ];

  await Promise.all(
    rssSpecs.map(async (spec) => {
      try {
        const xml = await safeFetchText(spec.url);
        const parsed = parseFeed(xml, spec.name, spec.bucket, spec.max);
        sourcesOk[spec.key] = parsed.length > 0;
        feedResults.push(...parsed);
      } catch (err) {
        console.warn(`${spec.key} failed:`, err.message);
        sourcesOk[spec.key] = false;
      }
    }),
  );

  // 2. NOAA SWPC Kp space weather (supports new object array schema + legacy array schema)
  let noaa = [];
  let maxKp = null;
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
    } else {
      sourcesOk.noaa = false;
    }
  } catch (err) {
    console.warn('NOAA failed:', err.message);
    sourcesOk.noaa = false;
  }

  // 3. Hacker News Algolia AI pulse
  let aiStories = [];
  try {
    const json = await safeFetchJson(
      'https://hn.algolia.com/api/v1/search_by_date?query=AI%20OR%20LLM%20OR%20agent&tags=story&numericFilters=points%3E20&hitsPerPage=10',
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
    console.warn('HN failed:', err.message);
    sourcesOk.hn = false;
  }

  // 4. Lucknow Live Weather & Air Quality (Open-Meteo — 26.8467, 80.9462)
  let lucknowWeather = null;
  try {
    const w = await safeFetchJson(
      'https://api.open-meteo.com/v1/forecast?latitude=26.8467&longitude=80.9462&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia/Kolkata&forecast_days=3',
    );
    if (w?.current) {
      lucknowWeather = {
        tempC: w.current.temperature_2m,
        feelsLikeC: w.current.apparent_temperature,
        humidityPct: w.current.relative_humidity_2m,
        windKmh: w.current.wind_speed_10m,
        weatherCode: w.current.weather_code,
        daily: (w.daily?.time || []).map((dt, i) => ({
          date: dt,
          maxC: w.daily.temperature_2m_max?.[i] ?? null,
          minC: w.daily.temperature_2m_min?.[i] ?? null,
          rainProbPct: w.daily.precipitation_probability_max?.[i] ?? null,
        })),
        updatedAt,
      };
      sourcesOk.lucknow_weather = true;
    } else {
      sourcesOk.lucknow_weather = false;
    }
  } catch (err) {
    console.warn('Lucknow weather failed:', err.message);
    sourcesOk.lucknow_weather = false;
  }

  let lucknowAqi = null;
  try {
    const aq = await safeFetchJson(
      'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=26.8467&longitude=80.9462&current=pm2_5,pm10,us_aqi&timezone=Asia/Kolkata',
    );
    if (aq?.current) {
      lucknowAqi = {
        pm25: aq.current.pm2_5,
        pm10: aq.current.pm10,
        usAqi: aq.current.us_aqi,
        updatedAt,
      };
      sourcesOk.lucknow_aqi = true;
    } else {
      sourcesOk.lucknow_aqi = false;
    }
  } catch (err) {
    console.warn('Lucknow AQI failed:', err.message);
    sourcesOk.lucknow_aqi = false;
  }

  // 5. USGS Global Earthquakes (M4.5+ last 24h)
  let earthquakes = [];
  try {
    const q = await safeFetchJson('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson');
    earthquakes = (q.features || [])
      .slice(0, 12)
      .map((f) => ({
        id: String(f.id),
        mag: Number(f.properties?.mag || 0),
        place: String(f.properties?.place || 'Unknown'),
        time: new Date(f.properties?.time || Date.now()).toISOString(),
        url: String(f.properties?.url || 'https://earthquake.usgs.gov/'),
        tsunami: Boolean(f.properties?.tsunami),
      }))
      .sort((a, b) => b.mag - a.mag);
    sourcesOk.usgs_quakes = true;
  } catch (err) {
    console.warn('USGS failed:', err.message);
    sourcesOk.usgs_quakes = false;
  }

  // 6. Optional CoinGecko BTC/USD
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
    } else {
      sourcesOk.btc = false;
    }
  } catch (err) {
    console.warn('CoinGecko failed:', err.message);
    sourcesOk.btc = false;
  }

  // Merge & dedupe news across all 12 RSS/Atom sources
  const newsFeed = dedupeNews(feedResults).slice(0, 100);
  const breakingAlerts = newsFeed.filter((n) => n.severity === 'high').slice(0, 16);
  const globalHeadlines = newsFeed.filter((n) => n.bucket === 'global').slice(0, 20);
  const indiaHeadlines = newsFeed.filter((n) => n.bucket === 'india').slice(0, 16);
  const lucknowHeadlines = newsFeed.filter((n) => n.bucket === 'lucknow').slice(0, 16);
  const aiPress = newsFeed.filter((n) => n.bucket === 'ai').slice(0, 18);
  const aiHeadlines = aiPress.slice(0, 6).map((h) => ({ title: h.title, url: h.url, pubDate: h.pubDate, source: h.source }));

  // Build Retroactive Missed Events & Catch-Up Queue
  const priorForecasts = Array.isArray(prev.autoForecasts) ? prev.autoForecasts : [];
  const prevMissed = Array.isArray(prev.missedEvents) ? prev.missedEvents : [];
  const seenMissedKeys = new Set(prevMissed.map((m) => m.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 42)));

  // Seed historical confirmed 28 Dec miss (Cuba airstrike) once so audit is completely honest
  const seededCuba = {
    id: 'MISS-CUBA-2026-12-28',
    detectedAt: '2026-12-28T12:44:00.000Z',
    title: 'U.S. launched airstrikes on military & naval shipyard targets in Havana Harbor, Cuba',
    domain: 'Geopolitics / Cuba',
    url: 'https://www.thehindu.com/news/international/us-attacks-cuba-donald-trump-december-28-2026-live-updates/article71864419.ece',
    source: 'The Hindu / The Guardian',
    reason: 'Prior snapshot only polled AI, Space Weather, and BTC — geopolitical feeds were not connected yet.',
    followUpPrediction: 'Heightened Havana airspace disruptions, airline reroutes, and diplomatic UN/CARICOM statements continue through 30 Dec 2026.',
    followUpChancePct: 82,
    resolvesOn: '2026-12-30',
  };
  const missedEvents = [...prevMissed];
  const cubaKey = seededCuba.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 42);
  if (!seenMissedKeys.has(cubaKey)) {
    missedEvents.unshift(seededCuba);
    seenMissedKeys.add(cubaKey);
  }

  for (const alert of breakingAlerts) {
    const k = alert.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 42);
    if (seenMissedKeys.has(k)) continue;
    // Skip duplicate Cuba headlines already covered by seeded entry
    if (/\bcuba\b/i.test(alert.title) && /\bstrike|attack|havana\b/i.test(alert.title)) continue;
    if (!matchesPriorForecast(alert.title, priorForecasts)) {
      seenMissedKeys.add(k);
      const kw = makeKeywords(alert.title).join(', ');
      missedEvents.unshift({
        id: `CATCH-${alert.id}`,
        detectedAt: updatedAt,
        title: alert.title,
        domain: alert.regions[0] || alert.bucket,
        url: alert.url,
        source: alert.source,
        reason: 'Detected as high-severity breaking event outside previous cycle forecasts; auto-added for follow-up coverage.',
        followUpPrediction: `Follow-up reporting, official statements, or operational impact on (${kw || alert.bucket}) persists over the next 24–48h.`,
        followUpChancePct: 72,
        resolvesOn: dayAfterIst,
      });
    }
  }
  const cappedMissed = missedEvents.slice(0, 30);

  // Build comprehensive Auto-Generated Predictions across ALL priority domains
  const skyToday = computeDaySky(todayIst);
  const skyNext = computeDaySky(dayAfterIst);
  const stormRiskPct = maxKp === null ? 15 : maxKp >= 5 ? 72 : maxKp >= 4 ? 38 : 12;

  const topGeo = breakingAlerts.find((a) => a.bucket === 'global') || globalHeadlines[0];
  const topIndia = indiaHeadlines[0];
  const topLucknow = lucknowHeadlines[0];
  const topAi = aiPress[0] || aiStories[0];
  const maxQuake = earthquakes[0] || null;
  const lkoMin = lucknowWeather?.daily?.[1]?.minC ?? lucknowWeather?.daily?.[0]?.minC ?? null;
  const lkoRain = lucknowWeather?.daily?.[1]?.rainProbPct ?? 0;

  const autoForecasts = [
    {
      id: `AUTO-LKO-WX-${dayAfterIst}`,
      domain: 'Lucknow & UP',
      prediction:
        lkoMin !== null && lkoMin <= 12
          ? `Lucknow winter chill/morning mist continues on ${dayAfterIst} (low ~${lkoMin}°C${lucknowAqi ? `, US AQI ~${lucknowAqi.usAqi}` : ''}).`
          : `Lucknow stays ${lkoRain >= 40 ? 'wet/cloudy' : 'mostly dry'} on ${dayAfterIst} (rain chance ${lkoRain}%).`,
      chancePct: lkoMin !== null && lkoMin <= 12 ? 84 : 76,
      resolvesOn: dayAfterIst,
      basis: 'Open-Meteo live Lucknow forecast (26.85°N, 80.95°E).',
      criteria: 'Observed Lucknow temperature & precipitation on Open-Meteo archive.',
    },
    ...(topLucknow
      ? [{
          id: `AUTO-LKO-NEWS-${dayAfterIst}`,
          domain: 'Lucknow & UP',
          prediction: `Local UP/Lucknow coverage tracks follow-ups on "${topLucknow.title.slice(0, 82)}".`,
          chancePct: 68,
          resolvesOn: dayAfterIst,
          basis: `Top signal from ${topLucknow.source}.`,
          criteria: 'Follow-up story appears in Lucknow RSS feed within 24–48h.',
        }]
      : []),
    ...(topGeo
      ? [{
          id: `AUTO-GEO-${dayAfterIst}`,
          domain: 'Global / Geopolitics',
          prediction: `Escalation/diplomatic fallout continues around "${topGeo.title.slice(0, 86)}" over the next 24–48h.`,
          chancePct: topGeo.severity === 'high' ? 82 : 66,
          resolvesOn: dayAfterIst,
          basis: `Flagged ${topGeo.severity.toUpperCase()} by ${topGeo.source} (${topGeo.regions.join(', ')}).`,
          criteria: 'Continued front-page updates across BBC/Guardian/Al Jazeera.',
        }]
      : []),
    {
      id: `AUTO-CUBA-${dayAfterIst}`,
      domain: 'Global / Geopolitics',
      prediction: `Cuba-US tensions keep Havana flight disruptions or UN/regional diplomatic warnings active through ${dayAfterIst}.`,
      chancePct: 79,
      resolvesOn: dayAfterIst,
      basis: '28 Dec U.S. airstrikes on Havana Harbor + FAA commercial flight pause.',
      criteria: 'Confirmed via Reuters/Guardian/The Hindu updates or airline notices.',
    },
    ...(topIndia
      ? [{
          id: `AUTO-IN-${dayAfterIst}`,
          domain: 'India',
          prediction: `India national/policy cycle keeps focus on "${topIndia.title.slice(0, 84)}" alongside 1 Jan rule readiness.`,
          chancePct: 71,
          resolvesOn: dayAfterIst,
          basis: `Lead item from ${topIndia.source}.`,
          criteria: 'Follow-up reported in The Hindu or Google News India.',
        }]
      : []),
    ...(topAi
      ? [{
          id: `AUTO-AI-${dayAfterIst}`,
          domain: 'AI & Models',
          prediction: `AI industry discourse keeps momentum around "${topAi.title.slice(0, 80)}" & multi-agent tooling.`,
          chancePct: 72,
          resolvesOn: dayAfterIst,
          basis: `Top AI item from ${'source' in topAi ? topAi.source : 'Hacker News AI'}.`,
          criteria: 'Sustained discussion in TechCrunch/Verge/HN AI feeds.',
        }]
      : []),
    {
      id: `AUTO-ME-${dayAfterIst}`,
      domain: 'For You / Builders',
      prediction: `Indian SMEs facing Jan 1 WhatsApp SIM-binding & ≤₹500 UPI alert changes drive immediate interest in checklist/compliance tools tied to your B2B AI suite.`,
      chancePct: 74,
      resolvesOn: '2027-01-03',
      basis: 'DoT/RBI Jan 1 cutover + CERT-In payment-tampering alert + MeitY AI draft.',
      criteria: 'Measurable engagement on free safety/readiness checklist outreach.',
    },
    {
      id: `AUTO-KP-${dayAfterIst}`,
      domain: 'Space & Astronomy',
      prediction: `Geomagnetic activity stays below G1 storm (Kp < 5.0) through ${dayAfterIst} UTC.`,
      chancePct: 100 - stormRiskPct,
      resolvesOn: dayAfterIst,
      basis: maxKp !== null ? `NOAA SWPC live forecast peak Kp is ${maxKp}.` : 'Baseline quiet solar wind outlook.',
      criteria: 'Verified via NOAA SWPC observed Kp archive.',
    },
    {
      id: `AUTO-EQ-${dayAfterIst}`,
      domain: 'Global / Disasters',
      prediction: `At least one M5.0+ global earthquake is logged on USGS over the next 24h (recent max: M${maxQuake ? maxQuake.mag.toFixed(1) : '—'}).`,
      chancePct: 86,
      resolvesOn: dayAfterIst,
      basis: 'Historical global seismic base rate (~3–4 M5.0+ quakes/day) + live USGS feed.',
      criteria: 'USGS 4.5_day GeoJSON feed.',
    },
  ];

  const existingHistory = Array.isArray(prev.history) ? prev.history : [];
  const filteredHistory = existingHistory.filter((h) => h.dateIst !== todayIst);
  const history = [
    {
      dateIst: todayIst,
      updatedAt,
      maxKp,
      aiCount: aiPress.length + aiStories.length,
      alertCount: breakingAlerts.length,
      newsCount: newsFeed.length,
      nakshatra: skyToday.nakshatra,
      tithi: `${skyToday.paksha} ${skyToday.tithi}`,
      lucknowTempC: lucknowWeather?.tempC ?? null,
      lucknowAqi: lucknowAqi?.usAqi ?? null,
      btcPrice: btcUsd?.price ?? null,
    },
    ...filteredHistory,
  ].slice(0, 30);

  const okCount = Object.values(sourcesOk).filter(Boolean).length;
  const totalSources = Object.keys(sourcesOk).length;

  // Live 6-vector Krrish-style Future Oracle pressure scores
  const geoHighCount = breakingAlerts.filter((b) => b.bucket === 'global').length;
  const aiSecHits = aiPress.filter((n) => /\b(breach|hack|stole|export|bill|warns|attack|cyber|law|ban|safety)\b/i.test(n.title)).length;
  const quakes5 = earthquakes.filter((q) => q.mag >= 5).length;
  const lkoAqiVal = lucknowAqi?.usAqi ?? 150;
  const lkoMinVal = lucknowWeather?.daily?.[1]?.minC ?? lucknowWeather?.tempC ?? 10;
  const lkoRainVal = lucknowWeather?.daily?.[0]?.rainProbPct ?? 0;
  const oracleVectors = [
    { axis: 'Geopolitics', score: Math.min(98, Math.max(25, 42 + geoHighCount * 5)) },
    { axis: 'AI & Chips', score: Math.min(98, Math.max(35, 58 + aiSecHits * 8 + Math.min(aiPress.length, 15))) },
    { axis: 'Lucknow Stress', score: Math.min(98, Math.max(22, Math.round((lkoAqiVal / 240) * 55 + (lkoMinVal <= 10 ? 28 : 10) + (lkoRainVal >= 40 ? 18 : 4)))) },
    { axis: 'India Policy', score: Math.min(96, Math.max(30, 62 + indiaHeadlines.filter((i) => i.severity !== 'info').length * 4)) },
    { axis: 'Earth / Quakes', score: Math.min(95, Math.max(18, 28 + quakes5 * 11)) },
    { axis: 'Space / Sky', score: Math.min(95, Math.max(15, Math.round((maxKp ?? 3.0) * 18))) },
  ];

  const out = {
    version: 3,
    updatedAt,
    todayIst,
    dayAfterIst,
    scheduleUtc: 'Every 4 hours (00:00, 04:00, 08:00, 12:00, 16:00, 20:00 UTC)',
    sourcesOk,
    sourcesSummary: { ok: okCount, total: totalSources },
    oracleVectors,
    noaa: noaa.length ? noaa : prev.noaa || [],
    maxKp: maxKp ?? prev.maxKp ?? null,
    lucknowWeather: lucknowWeather ?? prev.lucknowWeather ?? null,
    lucknowAqi: lucknowAqi ?? prev.lucknowAqi ?? null,
    earthquakes: earthquakes.length ? earthquakes : prev.earthquakes || [],
    breakingAlerts,
    newsFeed,
    globalHeadlines,
    indiaHeadlines,
    lucknowHeadlines,
    aiStories: aiStories.length ? aiStories : prev.aiStories || [],
    aiHeadlines: aiHeadlines.length ? aiHeadlines : prev.aiHeadlines || [],
    btcUsd: btcUsd ?? prev.btcUsd ?? null,
    skyToday,
    skyNext,
    autoForecasts,
    missedEvents: cappedMissed,
    history,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + '\n');
  console.log(`Refreshed v2 latest.json for ${todayIst}: ${okCount}/${totalSources} sources OK | ${newsFeed.length} news | ${breakingAlerts.length} high alerts | ${cappedMissed.length} catch-up events | ${autoForecasts.length} forecasts`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
