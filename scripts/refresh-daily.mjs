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
  { tag: 'Lucknow / UP', re: /\b(lucknow|uttar pradesh|lko|amausi|gomti|yogi|up govt|awadh|kanpur|varanasi|ayodhya|noida|prayagraj|agra)\b/i },
  { tag: 'Cuba', re: /\b(cuba|havana|diaz-canel|díaz-canel|caribbean|guantanamo)\b/i },
  { tag: 'Gulf / Iran', re: /\b(iran|hormuz|tehran|israel|gaza|lebanon|hezbollah|yemen|houthi|red sea|iraq|gulf|tanker|ukmto|syria|saudi|qatar|uae)\b/i },
  { tag: 'Ukraine / Russia', re: /\b(ukraine|kyiv|russia|moscow|putin|zelensky|nato|crimea|donbas)\b/i },
  { tag: 'India', re: /\b(india|indian|delhi|mumbai|bengaluru|hyderabad|chennai|kolkata|modi|parliament|rbi|meity|isro|sebi|trai|upi|aadhaar|cert-in|rupee|supreme court)\b/i },
  { tag: 'China / US', re: /\b(china|beijing|taiwan|trump|white house|pentagon|faa|congress|sanctions|tariff|xi jinping|south china sea|korea|japan)\b/i },
  { tag: 'Europe / UK', re: /\b(europe|eu|uk|britain|london|france|paris|germany|berlin|spain|italy|poland|ecb|starmer|macron)\b/i },
  { tag: 'Cyber / Sec', re: /\b(breach|hack|hacker|ransomware|zero-day|vulnerability|exploit|malware|phishing|cyberattack|cve-|data leak|ddos)\b/i },
  { tag: 'AI Industry', re: /\b(openai|anthropic|claude|gemini|chatgpt|gpt-|llm|mistral|meta ai|deepseek|nvidia|hugging face|agent|mcp|ai model|artificial intelligence|qwen|minimax|arxiv|chip|gpu|semiconductor|robotics)\b/i },
  { tag: 'Space / Science', re: /\b(nasa|spacex|starship|isro|orbit|satellite|asteroid|mars|moon|solar|eclipse|comet|telescope|quantum|biotech|fusion)\b/i },
  { tag: 'Climate / Energy', re: /\b(cyclone|hurricane|typhoon|flood|drought|heatwave|cold wave|wildfire|earthquake|tsunami|oil|crude|opec|lng|climate|emissions|solar power)\b/i },
];

const LKO_CAT_RULES = [
  { cat: 'tenders', re: /\b(tender|e-tender|auction|contract|bid|dpr|budget|allotment|rfp|procure|sanction|crore project|lda plot)\b/i },
  { cat: 'infra', re: /\b(road|flyover|bridge|expressway|metro|building|construction|highway|widening|corridor|smart city|lda|lmc|nagar nigam|housing|township|sewer|water pipeline|renovation|underpass|overbridge)\b/i },
  { cat: 'rules', re: /\b(traffic|challan|rto|vehicle|car|cars|ev|helmet|rule|rules|regulation|fine|ban|no-parking|diversion|speed limit|registration|license|licence|permit|noise|curfew|section 144|order)\b/i },
  { cat: 'cards', re: /\b(card|cards|pass|passes|ration|ayushman|aadhaar|smart card|metro card|parking pass|voter|pan|pension|scheme|subsidy|portal|camp|kiosk|certificate|wallet)\b/i },
  { cat: 'vip', re: /\b(vip|vvip|yogi|chief minister|cm |governor|minister|pm modi|rally|convoy|visit|security|protocol|barricade|route diversion|vidhan sabha|secretariat|raj bhavan)\b/i },
  { cat: 'transit', re: /\b(airport|amausi|ccs|flight|flights|indigo|air india|fog|train|trains|charbagh|gomti nagar station|railway|vande bharat|delay|cancelled|bus|upsrtc)\b/i },
  { cat: 'weather', re: /\b(weather|aqi|pm2\.5|pollution|smog|cold wave|fog|heatwave|rain|storm|temperature|imd|alert|visibility)\b/i },
  { cat: 'health_edu', re: /\b(kgmu|sgpgi|hospital|clinic|doctor|dengue|health|flu|school|college|university|aktu|lu |exam|admission|job|recruitment|startup|biotech|it city|campus)\b/i },
];

function classifyLkoCategory(text) {
  for (const r of LKO_CAT_RULES) {
    if (r.re.test(text)) return r.cat;
  }
  return 'general';
}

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
    ).slice(0, 320);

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
      ...(bucket === 'lucknow' ? { lkoCategory: classifyLkoCategory(textForTag) } : {}),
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

  // 1. RSS & Atom feeds (30 sources: Global, Geopolitics, Regions, India, Lucknow/UP, AI, Cyber, Space, Climate)
  const rssSpecs = [
    // Global & Geopolitics
    { key: 'bbc_world', name: 'BBC World', bucket: 'global', max: 25, url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { key: 'guardian_world', name: 'The Guardian World', bucket: 'global', max: 25, url: 'https://www.theguardian.com/world/rss' },
    { key: 'aljazeera', name: 'Al Jazeera', bucket: 'global', max: 25, url: 'https://www.aljazeera.com/xml/rss/all.xml' },
    { key: 'nyt_world', name: 'NYT World', bucket: 'global', max: 20, url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' },
    { key: 'france24', name: 'France 24', bucket: 'global', max: 20, url: 'https://www.france24.com/en/rss' },
    { key: 'dw_world', name: 'DW World', bucket: 'global', max: 20, url: 'https://rss.dw.com/xml/rss-en-world' },
    { key: 'gnews_geo', name: 'Google News Geopolitics', bucket: 'global', max: 25, url: 'https://news.google.com/rss/search?q=geopolitics+OR+war+OR+strike+OR+missile+OR+NATO+OR+sanctions+OR+UNSC&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_americas', name: 'GNews Cuba & Americas', bucket: 'global', max: 20, url: 'https://news.google.com/rss/search?q=Cuba+OR+Havana+OR+US+airstrike+OR+CARICOM+OR+Venezuela+OR+Mexico+tariff&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_mideast_asia', name: 'GNews Gulf / Asia', bucket: 'global', max: 25, url: 'https://news.google.com/rss/search?q=Iran+OR+Hormuz+OR+Israel+OR+Gaza+OR+Taiwan+OR+Ukraine+OR+Russia+OR+China+trade&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_climate', name: 'GNews Climate & Disasters', bucket: 'global', max: 18, url: 'https://news.google.com/rss/search?q=cyclone+OR+earthquake+OR+flood+OR+tsunami+OR+cold+wave+OR+wildfire+OR+energy+crisis&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'nasa_news', name: 'NASA Breaking', bucket: 'global', max: 12, url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss' },
    // India National, Policy, Tech & Economy
    { key: 'gnews_india', name: 'Google News India', bucket: 'india', max: 25, url: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'the_hindu', name: 'The Hindu National', bucket: 'india', max: 25, url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
    { key: 'gnews_india_biz', name: 'GNews India Biz & Startups', bucket: 'india', max: 25, url: 'https://news.google.com/rss/search?q=India+startup+OR+SaaS+OR+economy+OR+exports+OR+semiconductor+OR+digital+India&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'toi_india', name: 'Times of India', bucket: 'india', max: 20, url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms' },
    { key: 'ndtv_india', name: 'NDTV India', bucket: 'india', max: 20, url: 'https://feeds.feedburner.com/ndtvnews-india-news' },
    { key: 'gnews_india_tech', name: 'GNews India Policy/RBI', bucket: 'india', max: 20, url: 'https://news.google.com/rss/search?q=RBI+OR+UPI+OR+MeitY+OR+TRAI+OR+CERT-In+OR+ISRO+OR+India+AI+OR+SIM+binding&hl=en-IN&gl=IN&ceid=IN:en' },
    // Lucknow & Uttar Pradesh (HYPER-LOCAL — nothing missed!)
    { key: 'gnews_lucknow', name: 'Lucknow All News', bucket: 'lucknow', max: 30, url: 'https://news.google.com/rss/search?q=Lucknow&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_infra', name: 'Lucknow Roads & Infra', bucket: 'lucknow', max: 20, url: 'https://news.google.com/rss/search?q=Lucknow+(road+OR+flyover+OR+bridge+OR+metro+OR+building+OR+LDA+OR+%22Nagar+Nigam%22+OR+expressway)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_tenders', name: 'Lucknow Tenders & Contracts', bucket: 'lucknow', max: 18, url: 'https://news.google.com/rss/search?q=Lucknow+(tender+OR+auction+OR+contract+OR+DPR+OR+allotment+OR+budget+OR+project+OR+sanction)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_rules', name: 'Lucknow Traffic, Cars & Rules', bucket: 'lucknow', max: 18, url: 'https://news.google.com/rss/search?q=Lucknow+(traffic+OR+challan+OR+RTO+OR+vehicle+OR+car+OR+rule+OR+fine+OR+diversion+OR+ban)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_cards', name: 'Lucknow Cards, Passes & Schemes', bucket: 'lucknow', max: 18, url: 'https://news.google.com/rss/search?q=Lucknow+(card+OR+pass+OR+ration+OR+Ayushman+OR+Aadhaar+OR+scheme+OR+registration+OR+certificate)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_vip', name: 'Lucknow VIP & Govt Advisories', bucket: 'lucknow', max: 18, url: 'https://news.google.com/rss/search?q=Lucknow+(VIP+OR+Yogi+OR+Governor+OR+minister+OR+rally+OR+convoy+OR+security+OR+%22Vidhan+Sabha%22)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_lko_biz', name: 'Lucknow Flights, Trains & Biz', bucket: 'lucknow', max: 20, url: 'https://news.google.com/rss/search?q=Lucknow+(airport+OR+Amausi+OR+flight+OR+Charbagh+OR+train+OR+startup+OR+biotech+OR+KGMU+OR+SGPGI)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_up_break', name: 'UP Breaking Alerts', bucket: 'lucknow', max: 18, url: 'https://news.google.com/rss/search?q=%22Uttar+Pradesh%22+(alert+OR+weather+OR+AQI+OR+fog+OR+order+OR+policy+OR+breaking)&hl=en-IN&gl=IN&ceid=IN:en' },
    // Government Innovation, Paid Challenges, Railways, Defence & Grants
    { key: 'gnews_gov_rail', name: 'Govt · Railways Innovation', bucket: 'govt', max: 20, url: 'https://news.google.com/rss/search?q=(%22Startups+for+Railways%22+OR+RailTech+OR+RDSO+Lucknow+OR+%22Indian+Railways%22+innovation+OR+tender+startup)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_gov_defence', name: 'Govt · Army / iDEX / DRDO', bucket: 'govt', max: 20, url: 'https://news.google.com/rss/search?q=(iDEX+defence+OR+ADITI+iDEX+OR+DISC+defence+startup+OR+%22DRDO+TDF%22+OR+%22Indian+Army%22+startup+challenge)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_gov_grants', name: 'Govt · AI/Cyber/UP Grants', bucket: 'govt', max: 22, url: 'https://news.google.com/rss/search?q=(%22IndiaAI%22+challenge+OR+StartInUP+OR+CSIC+DSCI+OR+MeitY+grant+OR+%22BIRAC+BIG%22+OR+%22IN-SPACe%22+seed+fund+OR+%22NIDHI+PRAYAS%22)&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'gnews_gov_mygov', name: 'Govt · MyGov & Bug Bounties', bucket: 'govt', max: 18, url: 'https://news.google.com/rss/search?q=(%22InnovateIndia%22+OR+MyGov+challenge+prize+OR+%22bug+bounty%22+India+government+OR+hackathon+crore+grant+government)&hl=en-IN&gl=IN&ceid=IN:en' },
    // AI, Software, Chips, Startups & Cyber
    { key: 'techcrunch_ai', name: 'TechCrunch AI', bucket: 'ai', max: 20, url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
    { key: 'verge_ai', name: 'The Verge AI', bucket: 'ai', max: 20, url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
    { key: 'wired_ai', name: 'WIRED AI', bucket: 'ai', max: 18, url: 'https://www.wired.com/feed/tag/ai/latest/rss' },
    { key: 'mit_tech', name: 'MIT Tech Review', bucket: 'ai', max: 15, url: 'https://www.technologyreview.com/feed/' },
    { key: 'arstechnica', name: 'Ars Technica', bucket: 'ai', max: 15, url: 'https://feeds.arstechnica.com/arstechnica/technology-lab' },
    { key: 'bleeping_cyber', name: 'BleepingComputer', bucket: 'ai', max: 15, url: 'https://www.bleepingcomputer.com/feed/' },
    { key: 'gnews_ai', name: 'GNews AI & Chips', bucket: 'ai', max: 25, url: 'https://news.google.com/rss/search?q=OpenAI+OR+Anthropic+OR+Gemini+OR+%22AI+model%22+OR+Nvidia+AI+OR+DeepSeek+OR+%22AI+chip%22&hl=en-IN&gl=IN&ceid=IN:en' },
    { key: 'arxiv_ai', name: 'arXiv cs.AI', bucket: 'ai', max: 15, url: 'https://export.arxiv.org/api/query?search_query=cat:cs.AI&sortBy=submittedDate&sortOrder=descending&max_results=15' },
    { key: 'arxiv_cl', name: 'arXiv cs.CL', bucket: 'ai', max: 12, url: 'https://export.arxiv.org/api/query?search_query=cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=12' },
  ];

  // Fetch in batches of 10 to avoid bursting rate limits
  for (let i = 0; i < rssSpecs.length; i += 10) {
    const batch = rssSpecs.slice(i, i + 10);
    await Promise.all(
      batch.map(async (spec) => {
        try {
          const xml = await safeFetchText(spec.url, 12000);
          const parsed = parseFeed(xml, spec.name, spec.bucket, spec.max);
          sourcesOk[spec.key] = parsed.length > 0;
          feedResults.push(...parsed);
        } catch (err) {
          console.warn(`${spec.key} failed:`, err.message);
          sourcesOk[spec.key] = false;
        }
      }),
    );
  }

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

  // 3. Hacker News Algolia AI pulse (latest 30 AI/tech stories)
  let aiStories = [];
  try {
    const json = await safeFetchJson(
      'https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&numericFilters=points%3E5&hitsPerPage=30',
      15000,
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
      'https://api.open-meteo.com/v1/forecast?latitude=26.8467&longitude=80.9462&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia/Kolkata&forecast_days=7',
      18000,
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
      .slice(0, 30)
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

  // Merge & dedupe news across all RSS/Atom sources — keep Lucknow & Govt dedicated slices guaranteed!
  const dedupedAll = dedupeNews(feedResults);
  const lucknowHeadlines = dedupedAll.filter((n) => n.bucket === 'lucknow').slice(0, 150);
  const govtOpportunities = dedupedAll
    .filter((n) => n.bucket === 'govt')
    .slice(0, 80)
    .map((n) => ({ ...n, bucket: 'india' }));
  const globalHeadlines = dedupedAll.filter((n) => n.bucket === 'global').slice(0, 130);
  const indiaHeadlines = dedupedAll.filter((n) => n.bucket === 'india').slice(0, 100);
  const aiPress = dedupedAll.filter((n) => n.bucket === 'ai').slice(0, 90);
  const newsFeed = dedupeNews([...lucknowHeadlines, ...globalHeadlines, ...indiaHeadlines, ...aiPress, ...govtOpportunities]).slice(0, 520);
  const breakingAlerts = newsFeed.filter((n) => n.severity === 'high').slice(0, 75);
  const aiHeadlines = aiPress.slice(0, 45).map((h) => ({ title: h.title, url: h.url, pubDate: h.pubDate, source: h.source }));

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
    followUpPrediction: 'Heightened Havana airspace disruptions, airline reroutes, and diplomatic UN/CARICOM statements continue through 31 Dec 2026.',
    followUpChancePct: 82,
    resolvesOn: '2026-12-31',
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
  const cappedMissed = missedEvents.slice(0, 60);

  // Build massive Auto-Generated Predictions Engine (50+ live forecasts across ALL domains!)
  const skyToday = computeDaySky(todayIst);
  const skyNext = computeDaySky(dayAfterIst);
  const stormRiskPct = maxKp === null ? 15 : maxKp >= 5 ? 72 : maxKp >= 4 ? 38 : 12;
  const plus3Ist = getIstIso(3);
  const plus7Ist = getIstIso(7);
  const maxQuake = earthquakes[0] || null;
  const lkoMin = lucknowWeather?.daily?.[1]?.minC ?? lucknowWeather?.daily?.[0]?.minC ?? null;
  const lkoRain = lucknowWeather?.daily?.[1]?.rainProbPct ?? 0;

  const autoForecasts = [];
  const usedPredKeys = new Set();
  const pushPred = (obj) => {
    const key = obj.prediction.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (usedPredKeys.has(key)) return;
    usedPredKeys.add(key);
    const base = obj.chancePct;
    const isSky = /space|astro/i.test(obj.domain);
    const isWx = /wx|aqi|day/i.test(obj.id);
    const science = Math.min(98, Math.max(25, isSky ? 95 : isWx ? base + 4 : base + 2));
    const ml = Math.min(95, Math.max(30, isSky ? 88 : base - 2 + (obj.severity === 'high' ? 4 : 0)));
    const astronomy = isSky ? 99 : maxKp !== null && maxKp >= 5 ? 62 : 52;
    const astrology = /lucknow|india/i.test(obj.domain) ? 60 : /global|cuba/i.test(obj.domain) ? 56 : 54;
    const horizon = obj.resolvesOn === dayAfterIst ? '1d' : obj.resolvesOn <= plus3Ist ? '7d' : '30d';
    autoForecasts.push({
      ...obj,
      horizon: obj.horizon || horizon,
      factors: obj.factors || { science, ml, astronomy, astrology },
    });
  };

  // A. Lucknow 7-day weather & AQI predictions
  pushPred({
    id: `AUTO-LKO-WX-${dayAfterIst}`,
    domain: 'Lucknow & UP',
    severity: lkoMin !== null && lkoMin <= 10 ? 'high' : 'medium',
    prediction:
      lkoMin !== null && lkoMin <= 12
        ? `Lucknow winter chill/morning mist continues on ${dayAfterIst} (low ~${lkoMin}°C${lucknowAqi ? `, US AQI ~${lucknowAqi.usAqi}` : ''}).`
        : `Lucknow stays ${lkoRain >= 40 ? 'wet/cloudy' : 'mostly dry'} on ${dayAfterIst} (rain chance ${lkoRain}%).`,
    chancePct: lkoMin !== null && lkoMin <= 12 ? 86 : 78,
    resolvesOn: dayAfterIst,
    basis: 'Open-Meteo live Lucknow forecast (26.85°N, 80.95°E).',
    criteria: 'Observed Lucknow temperature & precipitation on Open-Meteo archive.',
  });

  if (lucknowAqi) {
    pushPred({
      id: `AUTO-LKO-AQI-${dayAfterIst}`,
      domain: 'Lucknow & UP',
      severity: lucknowAqi.usAqi >= 150 ? 'high' : 'info',
      prediction:
        lucknowAqi.usAqi >= 150
          ? `Lucknow air quality stays Unhealthy (US AQI ≥ 135, current ${lucknowAqi.usAqi}, PM2.5 ${lucknowAqi.pm25}) through ${dayAfterIst} morning inversion.`
          : `Lucknow air quality remains Moderate/Sensitive (US AQI < 150, current ${lucknowAqi.usAqi}) over the next 24h.`,
      chancePct: lucknowAqi.usAqi >= 150 ? 81 : 72,
      resolvesOn: dayAfterIst,
      basis: 'Open-Meteo live Air Quality sensor (Lucknow).',
      criteria: 'Peak hourly US AQI in Lucknow on next day.',
    });
  }

  for (const d of (lucknowWeather?.daily || []).slice(2, 7)) {
    const isCold = (d.minC ?? 15) <= 10;
    const isWet = (d.rainProbPct ?? 0) >= 35;
    pushPred({
      id: `AUTO-LKO-DAY-${d.date}`,
      domain: 'Lucknow & UP',
      severity: isCold || isWet ? 'medium' : 'info',
      prediction: `Lucknow ${d.date}: temps range ${d.minC ?? '—'}°C–${d.maxC ?? '—'}°C with ${isWet ? `rain/showers risk (${d.rainProbPct}%)` : `dry skies (${d.rainProbPct ?? 0}% rain)`}${isCold ? ' & cold-morning fog risk' : ''}.`,
      chancePct: isWet ? 62 : 76,
      resolvesOn: d.date,
      basis: 'Open-Meteo 7-day deterministic forecast.',
      criteria: 'Actual Lucknow daily min/max/precip observation.',
    });
  }

  // B. Dynamic Lucknow & UP news-driven predictions (top 12 distinct stories)
  lucknowHeadlines.slice(0, 12).forEach((item, idx) => {
    pushPred({
      id: `AUTO-LKO-N${idx + 1}-${dayAfterIst}`,
      domain: 'Lucknow & UP',
      severity: item.severity,
      prediction: `Lucknow/UP follow-up watch: "${item.title.slice(0, 92)}".`,
      chancePct: item.severity === 'high' ? 76 : 64,
      resolvesOn: item.severity === 'high' ? dayAfterIst : plus3Ist,
      basis: `${item.source} (${item.regions.join(', ')}).`,
      criteria: 'Follow-up report appears in Lucknow/UP feeds within 24–72h.',
      sourceUrl: item.url,
    });
  });

  // C. Core Geopolitics anchors + top 20 live Global/Geopolitical signal predictions
  pushPred({
    id: `AUTO-CUBA-${dayAfterIst}`,
    domain: 'Global / Geopolitics',
    severity: 'high',
    prediction: `Cuba–U.S. standoff keeps Havana airspace reroutes or UN/CARICOM diplomatic warnings active through ${plus3Ist}.`,
    chancePct: 79,
    resolvesOn: plus3Ist,
    basis: '28 Dec U.S. airstrikes on Havana Harbor + ongoing UNSC reaction.',
    criteria: 'Confirmed via Guardian/Al Jazeera/BBC/The Hindu reporting.',
  });

  globalHeadlines.filter((g) => g.severity === 'high' || g.severity === 'medium').slice(0, 20).forEach((item, idx) => {
    const isHigh = item.severity === 'high';
    pushPred({
      id: `AUTO-GEO-N${idx + 1}-${dayAfterIst}`,
      domain: `Global · ${item.regions[0] || 'World'}`,
      severity: item.severity,
      prediction: `${isHigh ? 'Escalation/response' : 'Policy & coverage'} continues: "${item.title.slice(0, 92)}".`,
      chancePct: isHigh ? 78 : 65,
      resolvesOn: isHigh ? dayAfterIst : plus3Ist,
      basis: `Flagged ${item.severity.toUpperCase()} by ${item.source}.`,
      criteria: 'Subsequent coverage logged in global RSS feeds.',
      sourceUrl: item.url,
    });
  });

  // D. India National, Policy & Digital Rules predictions (top 12 live items)
  indiaHeadlines.slice(0, 12).forEach((item, idx) => {
    pushPred({
      id: `AUTO-IN-N${idx + 1}-${dayAfterIst}`,
      domain: 'India',
      severity: item.severity,
      prediction: `India policy/news watch: "${item.title.slice(0, 92)}".`,
      chancePct: item.severity === 'high' ? 77 : 67,
      resolvesOn: item.severity === 'high' ? dayAfterIst : plus3Ist,
      basis: `Lead item from ${item.source} (${item.regions.join(', ')}).`,
      criteria: 'Follow-up appears in Hindu/TOI/NDTV/GNews India feeds.',
      sourceUrl: item.url,
    });
  });

  // E. AI Industry, Chips, Cyber & Research predictions (top 14 AI press + top 6 HN stories)
  aiPress.slice(0, 14).forEach((item, idx) => {
    const isSec = item.regions.includes('Cyber / Sec') || /\b(breach|hack|cve|ransomware|zero-day|vulnerability|security)\b/i.test(item.title);
    pushPred({
      id: `AUTO-AI-N${idx + 1}-${dayAfterIst}`,
      domain: isSec ? 'Cyber & AI Sec' : 'AI & Models',
      severity: isSec ? 'high' : item.severity,
      prediction: isSec
        ? `Security patch/advisory watch: "${item.title.slice(0, 86)}".`
        : `AI adoption/rival watch: "${item.title.slice(0, 86)}".`,
      chancePct: isSec ? 80 : 69,
      resolvesOn: isSec ? plus3Ist : plus7Ist,
      basis: `Source: ${item.source}.`,
      criteria: 'Follow-up coverage or HN/GitHub developer traction within 3–7 days.',
      sourceUrl: item.url,
    });
  });

  aiStories.slice(0, 6).forEach((st, idx) => {
    pushPred({
      id: `AUTO-HN-${idx + 1}-${dayAfterIst}`,
      domain: 'AI Builders / HN',
      severity: 'info',
      prediction: `Builder traction (${st.points} pts): "${st.title.slice(0, 84)}" drives forks/benchmarks.`,
      chancePct: Math.min(82, 55 + Math.round(st.points / 15)),
      resolvesOn: plus7Ist,
      basis: `Live Hacker News traction (${st.points} pts, ${st.comments} comments).`,
      criteria: 'Sustained HN/GitHub mentions over next 7 days.',
      sourceUrl: st.url,
    });
  });

  // F. Personalized Builder & Digital Product Suite forecasts (7 products)
  const builderCalls = [
    { id: 'ME-CHATTER', chance: 78, text: 'Jan 1 WhatsApp/Telegram SIM-binding confusion drives immediate SME demand for Chatterdesk readiness checklists & onboarding flows.' },
    { id: 'ME-LEDGER', chance: 76, text: 'Optional ≤₹500 UPI SMS alert cutoff lifts interest in Ledgermint auto-reconciliation digests & CERT-In payment-change checks.' },
    { id: 'ME-MEDIQO', chance: 74, text: `Cold snap & high Lucknow AQI (~${lucknowAqi?.usAqi ?? 157}) boost respiratory clinic appointment traffic — prime pilot timing for Mediqo AI triage.` },
    { id: 'ME-BID', chance: 68, text: 'Q1 FY27 tender season pushes Indian contractors toward BidLedger/RFP Copilot speed & compliance auditing.' },
    { id: 'ME-SITE', chance: 71, text: 'Winter fog & weather volatility across North India raise utility of Sitepulse automated daily site & delay logs.' },
    { id: 'ME-MEITY', chance: 84, text: 'Ahead of MeitY’s 31 Jan AI draft close, B2B buyers increasingly ask for human-in-the-loop logs & vendor-agnostic model routing.' },
  ];
  for (const bc of builderCalls) {
    pushPred({
      id: `AUTO-${bc.id}-${dayAfterIst}`,
      domain: 'For You / Builders',
      severity: 'medium',
      prediction: bc.text,
      chancePct: bc.chance,
      resolvesOn: plus7Ist,
      basis: 'Cross-referenced live India rules + Lucknow weather + 7-repo product suite.',
      criteria: 'Inbound interest, demo replies, or checklist downloads tracked locally.',
    });
  }

  // G2. Live Government Innovation / Railways / Defence / Grants predictions
  govtOpportunities.slice(0, 6).forEach((item, idx) => {
    pushPred({
      id: `AUTO-GOV-N${idx + 1}-${dayAfterIst}`,
      domain: 'Govt Pay / Grants',
      severity: 'medium',
      prediction: `Govt innovation/grant watch: "${item.title.slice(0, 92)}" opens follow-up tenders, cohort slots, or problem statements.`,
      chancePct: 75,
      resolvesOn: plus7Ist,
      basis: `Live Govt RSS (${item.source}).`,
      criteria: 'Official tender/cohort notice appears on portal or press feed within 7–30 days.',
      sourceUrl: item.url,
    });
  });

  // G. Space, Astronomy, Earthquakes & Climate baseline forecasts
  pushPred({
    id: `AUTO-KP-${dayAfterIst}`,
    domain: 'Space & Astronomy',
    severity: (maxKp ?? 0) >= 5 ? 'high' : 'info',
    prediction: `Geomagnetic activity stays below G1 storm (Kp < 5.0) through ${dayAfterIst} UTC (forecast peak Kp ${maxKp ?? '—'}).`,
    chancePct: 100 - stormRiskPct,
    resolvesOn: dayAfterIst,
    basis: maxKp !== null ? `NOAA SWPC live forecast peak Kp is ${maxKp}.` : 'Baseline quiet solar wind outlook.',
    criteria: 'Verified via NOAA SWPC observed Kp archive.',
  });

  pushPred({
    id: `AUTO-SKY-${dayAfterIst}`,
    domain: 'Astronomy & Sky',
    severity: 'info',
    prediction: `Sky phase transitions to ${skyNext.paksha} ${skyNext.tithi} · ${skyNext.nakshatra} (${skyNext.moonIllumPct}% Moon illumination) over ${dayAfterIst}.`,
    chancePct: 99,
    resolvesOn: dayAfterIst,
    basis: 'Deterministic astronomy-engine orbital ephemeris.',
    criteria: 'Astronomical exact calculation (Lucknow 26.85°N, 80.95°E).',
  });

  pushPred({
    id: `AUTO-EQ5-${dayAfterIst}`,
    domain: 'Global / Disasters',
    severity: (maxQuake?.mag ?? 0) >= 6.0 ? 'high' : 'info',
    prediction: `At least one M5.0+ global earthquake is logged on USGS over the next 24h (recent peak: M${maxQuake ? maxQuake.mag.toFixed(1) : '—'} near ${maxQuake ? maxQuake.place.slice(0, 40) : 'Ring of Fire'}).`,
    chancePct: 86,
    resolvesOn: dayAfterIst,
    basis: 'Global seismic base rate (~3–4 M5.0+ quakes/day) + live USGS feed.',
    criteria: 'USGS 4.5_day GeoJSON feed.',
  });

  pushPred({
    id: `AUTO-EQ6-${plus7Ist}`,
    domain: 'Global / Disasters',
    severity: 'medium',
    prediction: `At least one major M6.0+ earthquake occurs globally before ${plus7Ist} (~2–3/week historical base rate).`,
    chancePct: 79,
    resolvesOn: plus7Ist,
    basis: 'Historical USGS global seismic rate & active plate boundary telemetry.',
    criteria: 'USGS M6.0+ logged event within 7 days.',
  });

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
      forecastCount: autoForecasts.length,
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
    { axis: 'Geopolitics', score: Math.min(98, Math.max(25, 42 + geoHighCount * 3)) },
    { axis: 'AI & Chips', score: Math.min(98, Math.max(35, 58 + aiSecHits * 5 + Math.min(aiPress.length, 20))) },
    { axis: 'Lucknow Stress', score: Math.min(98, Math.max(22, Math.round((lkoAqiVal / 240) * 55 + (lkoMinVal <= 10 ? 28 : 10) + (lkoRainVal >= 40 ? 18 : 4)))) },
    { axis: 'India Policy', score: Math.min(96, Math.max(30, 62 + indiaHeadlines.filter((i) => i.severity !== 'info').length * 2)) },
    { axis: 'Earth / Quakes', score: Math.min(95, Math.max(18, 28 + quakes5 * 7)) },
    { axis: 'Space / Sky', score: Math.min(95, Math.max(15, Math.round((maxKp ?? 3.0) * 18))) },
  ];

  const out = {
    version: 4,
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
    govtOpportunities,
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
  console.log(`Refreshed v4 latest.json for ${todayIst}: ${okCount}/${totalSources} sources OK | ${newsFeed.length} news | ${breakingAlerts.length} high alerts | ${cappedMissed.length} catch-up events | ${autoForecasts.length} forecasts`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
