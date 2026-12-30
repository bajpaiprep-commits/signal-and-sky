import type { EphemerisReport } from './ephemeris';
import type { DailyRefreshSnapshot, NewsItem } from './liveSignals';

export type HorizonId = '6h' | '24h' | '7d' | '30d' | '1y' | '5y';

export interface OracleVector {
  axis: string;
  score: number; // 0-100 live intensity/pressure
  fullMark: number;
  note: string;
}

export interface OracleScenario {
  query: string;
  riskLevel: 'LOW' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  confidencePct: number;
  baseCase: { pct: number; title: string; detail: string };
  upsideCase: { pct: number; title: string; detail: string };
  riskCase: { pct: number; title: string; detail: string };
  matchedSignals: NewsItem[];
  cosmicNote: string;
  actionForYou: string;
  horizonLabel: string;
}

export interface HorizonPrediction {
  domain: string;
  tone: 'gold' | 'teal' | 'blue' | 'coral' | 'amber';
  call: string;
  chancePct: number;
  driver: string;
  action: string;
}

export interface ButterflyChain {
  id: string;
  title: string;
  tone: 'coral' | 'blue' | 'teal' | 'gold';
  steps: Array<{ stage: string; detail: string }>;
  opportunity: string;
}

export const PRESET_SCENARIOS = [
  'What happens in Lucknow next 48 hours?',
  'Cuba–US conflict & UN escalation next 7 days',
  'Google Gemini breach & AI chip export bill impact',
  'India Jan 1 digital rules impact on my AI SaaS',
  'Iran / Strait of Hormuz risk & energy shock',
  'Best launch window for my next AI product',
];

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'will', 'happen', 'happens', 'next', 'over', 'about', 'with',
  'from', 'that', 'this', 'into', 'your', 'more', 'most', 'does', 'could', 'would', 'should',
  'impact', 'days', 'hours', 'year', 'years', 'month', 'months', 'week', 'weeks', 'best',
  'for', 'the', 'and', 'are', 'how', 'can',
]);

function extractTerms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

export function computeOracleVectors(snapshot: DailyRefreshSnapshot | null, ephemeris: EphemerisReport): OracleVector[] {
  const breaking = snapshot?.breakingAlerts || [];
  const geoHigh = breaking.filter((b) => b.bucket === 'global').length;
  const aiItems = (snapshot?.newsFeed || []).filter((n) => n.bucket === 'ai');
  const aiSecHits = aiItems.filter((n) => /\b(breach|hack|stole|export|bill|warns|attack|cyber|law|ban|safety)\b/i.test(n.title)).length;
  const maxKp = snapshot?.maxKp ?? 3.67;
  const quakes5 = (snapshot?.earthquakes || []).filter((q) => q.mag >= 5).length;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 179;
  const lkoMin = snapshot?.lucknowWeather?.daily?.[1]?.minC ?? snapshot?.lucknowWeather?.tempC ?? 10;
  const lkoRain = snapshot?.lucknowWeather?.daily?.[0]?.rainProbPct ?? 0;

  const geoScore = Math.min(98, Math.max(25, 42 + geoHigh * 5));
  const aiScore = Math.min(98, Math.max(35, 58 + aiSecHits * 8 + Math.min(aiItems.length, 15)));
  const lkoScore = Math.min(98, Math.max(22, Math.round((lkoAqi / 240) * 55 + (lkoMin <= 10 ? 28 : 10) + (lkoRain >= 40 ? 18 : 4))));
  const indiaScore = Math.min(96, Math.max(30, 62 + ((snapshot?.indiaHeadlines || []).filter((i) => i.severity !== 'info').length * 4)));
  const earthScore = Math.min(95, Math.max(18, 28 + quakes5 * 11));
  const spaceScore = Math.min(95, Math.max(15, Math.round(maxKp * 18)));

  return [
    { axis: 'Geopolitics', score: geoScore, fullMark: 100, note: `${geoHigh} high-severity global alerts active` },
    { axis: 'AI & Chips', score: aiScore, fullMark: 100, note: `${aiSecHits} security/export-bill spikes in ${aiItems.length} AI items` },
    { axis: 'Lucknow Stress', score: lkoScore, fullMark: 100, note: `AQI ${lkoAqi}, low ~${lkoMin}°C, rain ${lkoRain}%` },
    { axis: 'India Policy', score: indiaScore, fullMark: 100, note: 'Jan 1 rules + MeitY AI paper active' },
    { axis: 'Earth / Quakes', score: earthScore, fullMark: 100, note: `${quakes5} M5.0+ global quakes logged` },
    { axis: 'Space / Sky', score: spaceScore, fullMark: 100, note: `Kp ≤ ${maxKp.toFixed(2)} · ${ephemeris.moonPhaseName}` },
  ];
}

export function runFutureOracle(
  query: string,
  snapshot: DailyRefreshSnapshot | null,
  ephemeris: EphemerisReport,
): OracleScenario {
  const q = query.trim() || PRESET_SCENARIOS[0];
  const terms = extractTerms(q);
  const allNews = snapshot?.newsFeed || [];
  const matches = allNews
    .map((item) => {
      const hay = `${item.title} ${item.summary} ${item.regions.join(' ')} ${item.source}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (hay.includes(t)) score += item.severity === 'high' ? 3 : 2;
      }
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.item);

  const lkoMin = snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.5;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 179;
  const maxKp = snapshot?.maxKp ?? 3.67;
  const tightAspect = ephemeris.aspects[0];
  const cosmicNote = `${ephemeris.panchang.paksha} ${ephemeris.panchang.tithiName} · ${ephemeris.panchang.nakshatra} (Moon ${ephemeris.moonIlluminationPct}% lit). Abhijit Muhurta: ${ephemeris.panchang.abhijitMuhurta}, Rahu Kaal: ${ephemeris.panchang.rahuKaal}${tightAspect ? `. Tight aspect: ${tightAspect.planetA} ${tightAspect.aspectName} ${tightAspect.planetB} (${tightAspect.orb}°)` : ''}.`;

  // Tailored synthesis branches anchored on live data
  if (/lucknow|lko|uttar pradesh|\bup\b|weather|fog|aqi/i.test(q)) {
    return {
      query: q,
      riskLevel: lkoAqi >= 150 || lkoMin <= 9 ? 'ELEVATED' : 'LOW',
      confidencePct: 82,
      baseCase: {
        pct: 66,
        title: `Sharp winter chill (~${lkoMin}°C) & unhealthy air (AQI ~${lkoAqi}) persist`,
        detail: 'Morning haze/low visibility likely slows early commutes while daytime stays cool (~19–20°C) and dry. Local policy/infra chatter stays active around the planned UP biotechnology museum and new IndiGo Dubai–Lucknow flights.',
      },
      upsideCase: {
        pct: 19,
        title: 'Breezy clearing cuts AQI below 130 & speeds outdoor mobility',
        detail: 'Stronger afternoon winds disperse particulate matter briefly ahead of New Year evening travel.',
      },
      riskCase: {
        pct: 15,
        title: 'Dense fog spike & rail/flight delays (Amausi) + respiratory surge',
        detail: 'Cold surface inversion traps PM2.5 near ground, delaying early flights and lifting clinic visits.',
      },
      matchedSignals: matches,
      cosmicNote,
      actionForYou: 'Schedule outdoor errands midday (inside Abhijit window), wear a mask for morning commutes, and monitor clinic-bot demand opportunities (Mediqo) if respiratory visits rise.',
      horizonLabel: 'Next 24–72 Hours · Lucknow',
    };
  }

  if (/cuba|havana|trump|un\b|security council|war/i.test(q)) {
    return {
      query: q,
      riskLevel: 'CRITICAL',
      confidencePct: 76,
      baseCase: {
        pct: 58,
        title: 'Intense diplomatic standoff without immediate full-scale invasion',
        detail: 'UN Security Council condemnation, China/Russia pushback, and U.S. congressional scrutiny keep pressure high while Havana avoids direct strikes on U.S. assets. Regional flight reroutes and sanctions persist.',
      },
      upsideCase: {
        pct: 18,
        title: 'CARICOM / back-channel de-escalation & phased airspace reopening',
        detail: 'Caribbean mediators and domestic U.S. pushback open a cooling-off window over the next 7 days.',
      },
      riskCase: {
        pct: 24,
        title: 'Retaliatory incident or "War of the Whole People" mobilization escalates crisis',
        detail: 'A secondary strike or naval/cyber retaliation widens global energy, shipping, and airline disruption.',
      },
      matchedSignals: matches,
      cosmicNote,
      actionForYou: 'Expect volatile headlines and airline disruptions across Caribbean/Atlantic routes; avoid reactive financial bets. Watch cyber-alert spillover onto Western/APAC cloud infrastructure.',
      horizonLabel: 'Next 7 Days · Global Geopolitics',
    };
  }

  if (/gemini|breach|hack|chip|export|taiwan|openai|anthropic|ai|model|robot/i.test(q)) {
    return {
      query: q,
      riskLevel: 'HIGH',
      confidencePct: 78,
      baseCase: {
        pct: 60,
        title: 'Security hardening + chip export curbs reshape 2027 AI roadmaps',
        detail: 'Following Google’s confirmed breach involving code for two Gemini models and the U.S. AI chip export-control bill advancing without a veto, labs tighten weight security while enterprises accelerate multi-provider routing and open-weight backups.',
      },
      upsideCase: {
        pct: 24,
        title: 'Rapid defensive innovation: verifiable weights, local/open models & agent guardrails',
        detail: 'Smaller fine-tuned models (Mistral 5, Qwen4, MiniMax M4) and MCP/A2A security tooling attract fast enterprise budgets.',
      },
      riskCase: {
        pct: 16,
        title: 'Copycat model leaks or sharper U.S.–China/Taiwan semiconductor friction',
        detail: 'Supply-chain delays or retaliatory cyber operations briefly disrupt GPU availability and API latency.',
      },
      matchedSignals: matches,
      cosmicNote,
      actionForYou: 'Never lock your SaaS suite to a single LLM slug. Build a lightweight provider-agnostic router + audit-log layer right away (especially ahead of Dec 31 Copilot Fusion pricing changes).',
      horizonLabel: 'Next 7–30 Days · AI Industry',
    };
  }

  if (/jan 1|rule|sim|upi|sms|meity|india|saas|product|launch|window/i.test(q)) {
    return {
      query: q,
      riskLevel: 'ELEVATED',
      confidencePct: 81,
      baseCase: {
        pct: 64,
        title: 'High-confusion compliance week creates immediate SME demand',
        detail: 'From 1 Jan, WhatsApp/Telegram SIM-binding, optional ≤₹500 bank SMS alerts, and TRAI 24h outage rebates take effect while MeitY’s 24 Dec AI draft stays open until 31 Jan.',
      },
      upsideCase: {
        pct: 25,
        title: 'Viral distribution window for lightweight free checklists & micro-SaaS',
        detail: 'Offering free 5-minute readiness audits drives warm inbound leads into Chatterdesk, Ledgermint, and Mediqo.',
      },
      riskCase: {
        pct: 11,
        title: 'Bank/telco FAQ updates soften panic or shift rollout timelines',
        detail: 'Partial enforcement delays reduce urgency on consumer tools while B2B compliance value stays strong.',
      },
      matchedSignals: matches,
      cosmicNote,
      actionForYou: 'Ship a focused checklist or micro-feature inside Abhijit Muhurta (avoiding Rahu Kaal for major announcements). Best near-term reset window: post-New-Moon momentum after 7 Jan 2027.',
      horizonLabel: 'Next 1–30 Days · India & Builders',
    };
  }

  if (/iran|hormuz|gulf|tanker|oil|middle east/i.test(q)) {
    return {
      query: q,
      riskLevel: 'HIGH',
      confidencePct: 74,
      baseCase: {
        pct: 59,
        title: 'Continued maritime friction & stalled direct talks keep freight elevated',
        detail: 'Iran dismissed U.S. talk proposals as pretext while Strait of Hormuz drone/projectile risk remains elevated.',
      },
      upsideCase: {
        pct: 17,
        title: 'Informal safe-passage corridors stabilize India-bound crude flows',
        detail: 'Regional diplomacy caps oil spikes despite lingering tension.',
      },
      riskCase: {
        pct: 24,
        title: 'Major choke-point incident drives sudden crude/diesel & inflation jump',
        detail: 'Multi-day shipping halt raises logistics costs globally and across India.',
      },
      matchedSignals: matches,
      cosmicNote,
      actionForYou: 'Keep energy/freight assumptions conservative in client proposals (Pitchloom) and supplier terms (Vendorsure) through Q1 2027.',
      horizonLabel: 'Next 7–14 Days · Gulf & Energy',
    };
  }

  // Dynamic fallback synthesizer for ANY custom query
  const highHits = matches.filter((m) => m.severity === 'high').length;
  const riskLevel = highHits >= 2 ? 'HIGH' : matches.length >= 2 ? 'ELEVATED' : 'LOW';
  const basePct = riskLevel === 'HIGH' ? 54 : riskLevel === 'ELEVATED' ? 62 : 68;
  const riskPct = riskLevel === 'HIGH' ? 28 : riskLevel === 'ELEVATED' ? 20 : 14;
  const upPct = 100 - basePct - riskPct;

  return {
    query: q,
    riskLevel,
    confidencePct: Math.min(84, 52 + matches.length * 6),
    baseCase: {
      pct: basePct,
      title: matches.length
        ? `Momentum continues around "${matches[0].title.slice(0, 66)}..."`
        : 'Steady continuation of current baseline trajectory',
      detail: matches.length
        ? `Found ${matches.length} live matching signals across the 18-source feed (${highHits} high-severity). Expect follow-up reporting and incremental updates over the next 24–72 hours.`
        : `No urgent breaking alerts directly matched "${q}" in the last 100 live items. Space weather remains calm (Kp ≤ ${maxKp.toFixed(2)}). Check the World Radar or broaden keywords.`,
    },
    upsideCase: {
      pct: upPct,
      title: 'Constructive resolution or unexpected builder opportunity',
      detail: 'Clarity stabilizes early, opening room for focused product execution and outreach.',
    },
    riskCase: {
      pct: riskPct,
      title: 'Surprise escalation or data-source lag widens volatility',
      detail: 'If breaking developments accelerate between 4h scans, the Retroactive Catch-Up Queue logs and re-scores them automatically.',
    },
    matchedSignals: matches,
    cosmicNote,
    actionForYou: 'Cross-check live trigger links below before acting; pair major decisions with your high-clarity midday window.',
    horizonLabel: 'Dynamic Scan · Live 18-Source Corpus',
  };
}

export function buildFutureHorizons(snapshot: DailyRefreshSnapshot | null, ephemeris: EphemerisReport): Record<HorizonId, HorizonPrediction[]> {
  const lkoMin = snapshot?.lucknowWeather?.daily?.[1]?.minC ?? 8.5;
  const lkoAqi = snapshot?.lucknowAqi?.usAqi ?? 179;
  const maxKp = snapshot?.maxKp ?? 3.67;

  const baseHorizons: Record<HorizonId, HorizonPrediction[]> = {
    '6h': [
      {
        domain: 'Lucknow Weather',
        tone: 'gold',
        call: `Cool air holds (~${snapshot?.lucknowWeather?.tempC ?? 14.5}°C → night dip); unhealthy AQI (~${lkoAqi}) lingers`,
        chancePct: 89,
        driver: 'Open-Meteo live Lucknow sensor & weak surface wind.',
        action: 'Limit prolonged outdoor runs; plan indoor morning sprint.',
      },
      {
        domain: 'Space Weather',
        tone: 'teal',
        call: `Geomagnetic field stays calm below G1 storm threshold (Kp ≤ ${maxKp.toFixed(2)})`,
        chancePct: 88,
        driver: 'NOAA SWPC short-term forecast.',
        action: 'Clean GPS, telecom & satellite link conditions.',
      },
      {
        domain: 'Global Alerts',
        tone: 'coral',
        call: 'Ongoing UN & Washington fallout headlines following Cuba airstrike meeting',
        chancePct: 84,
        driver: 'BBC / Guardian / Al Jazeera / NYT / DW active breaking cluster.',
        action: 'Monitor the next 4h cron refresh for retaliatory signals.',
      },
      {
        domain: 'Cosmic Timing',
        tone: 'blue',
        call: `${ephemeris.panchang.nakshatra} · Abhijit window ${ephemeris.panchang.abhijitMuhurta}`,
        chancePct: 99,
        driver: 'Deterministic astronomical ephemeris for Lucknow.',
        action: 'Batch important calls or product pushes inside midday window.',
      },
    ],
    '24h': [
      {
        domain: 'Lucknow (31 Dec)',
        tone: 'gold',
        call: `Temperature drops sharply toward ~${lkoMin}°C min with dry haze/fog risk`,
        chancePct: 84,
        driver: 'Open-Meteo 7-day outlook (31 Dec–1 Jan cold snap).',
        action: 'Prepare for colder mornings & potential early flight/train delays.',
      },
      {
        domain: 'AI Industry',
        tone: 'blue',
        call: 'Security advisories & post-breach analysis dominate after Google Gemini model-code theft',
        chancePct: 82,
        driver: 'Reuters & CNBC confirmed breach headlines + export-control bill news.',
        action: 'Rotate API keys, check model-ID fallbacks, pitch secure AI workflows.',
      },
      {
        domain: 'India Deadlines',
        tone: 'coral',
        call: 'Final 24h rush for belated/revised ITR AY 2026–27 & Copilot Fusion 30% discount end',
        chancePct: 95,
        driver: 'Hard statutory & vendor calendar cutoffs (31 Dec 2026).',
        action: 'Finish filings & lock/audit AI token budgets before midnight.',
      },
      {
        domain: 'Earth / Seismic',
        tone: 'teal',
        call: 'At least one M5.0+ global earthquake logged on USGS feed',
        chancePct: 86,
        driver: 'Global seismic base rate & active Ring of Fire telemetry.',
        action: 'Auto-checked in next 4h USGS sweep.',
      },
    ],
    '7d': [
      {
        domain: 'India Digital Rules',
        tone: 'coral',
        call: 'Jan 1 WhatsApp SIM-binding, ≤₹500 SMS cutoff & TRAI outage rebates spark widespread user questions',
        chancePct: 87,
        driver: 'Confirmed 1 Jan 2027 regulatory rollout across major banks & telcos.',
        action: 'Release free 1-page SIM/UPI safety checklist to grow Chatterdesk & Ledgermint leads.',
      },
      {
        domain: 'Cuba & Geopolitics',
        tone: 'amber',
        call: 'Diplomatic clash persists at UN; low-to-moderate odds (~24%) of secondary military escalation',
        chancePct: 76,
        driver: 'US isolated at UNSC; bipartisan congressional pushback vs Havana warnings.',
        action: 'Watch aviation/insurance updates and cyber spillover alerts.',
      },
      {
        domain: 'Astronomy',
        tone: 'gold',
        call: 'Moon–Venus–Spica morning pairing (31 Dec–1 Jan) followed by Quadrantid meteors (4 Jan)',
        chancePct: 99,
        driver: 'NASA SKYCAL / EarthSky deterministic orbital calendar.',
        action: 'Best pre-dawn dark-sky viewing window before 7 Jan New Moon.',
      },
      {
        domain: 'AI Chip Policy',
        tone: 'blue',
        call: 'U.S. AI chip export-control bill moves toward law without signature; Taiwan risk chatter climbs',
        chancePct: 79,
        driver: 'The Verge / TechCrunch reporting on White House bill posture.',
        action: 'Track GPU cloud pricing & open-weight alternatives for Q1 budgets.',
      },
    ],
    '30d': [
      {
        domain: 'India AI Governance',
        tone: 'teal',
        call: 'MeitY 26-question AI regulatory consultation closes 31 Jan 2027 with industry push on agent liability',
        chancePct: 92,
        driver: 'Published MyGov InnovateIndia consultation deadline.',
        action: 'Submit founder perspective & turn readiness checks into B2B lead magnets.',
      },
      {
        domain: 'AI Builder Wave',
        tone: 'blue',
        call: 'Multi-agent MCP/A2A architectures & dynamic model routers become standard in production B2B SaaS',
        chancePct: 81,
        driver: '44+ Dec model launches + silent routing + Gemini breach lessons.',
        action: 'Add multi-model failover & audit logs across your 7-product suite.',
      },
      {
        domain: 'Lucknow Growth',
        tone: 'gold',
        call: 'Expanded IndiGo Dubai–Lucknow flights & UP biotech museum planning draw local business attention',
        chancePct: 78,
        driver: 'Gulf News & Economic Times Pharma Lucknow announcements.',
        action: 'Explore healthcare/clinic AI outreach (Mediqo) & SME automation in Lucknow.',
      },
      {
        domain: 'Lunar Reset',
        tone: 'amber',
        call: '7 Jan New Moon opens January’s cleanest launch cycle; 21 Jan Full Supermoon peaks visibility',
        chancePct: 99,
        driver: 'Deterministic lunar cycle calendar.',
        action: 'Target 8–14 Jan for public launches after holiday noise clears.',
      },
    ],
    '1y': [
      {
        domain: 'Agentic AI Economy',
        tone: 'blue',
        call: 'Vertical domain AI copilots (clinics, invoices, tenders, field ops) outpace generic chatbots in SME revenue',
        chancePct: 80,
        driver: 'Enterprise buyers shifting from experiments to audited ROI workflows.',
        action: 'Double down on paid pilots in WhatsApp, AP/invoicing, and clinic niches.',
      },
      {
        domain: 'AI Security & Regulation',
        tone: 'coral',
        call: 'India enacts graded AI-agent accountability rules & mandatory model-breach disclosure timelines',
        chancePct: 68,
        driver: 'MeitY Dec 2026 draft + rising frontier model cyber breaches.',
        action: 'Bake human-in-the-loop approvals & logs into every agent today.',
      },
      {
        domain: 'Humanoid & Edge Robotics',
        tone: 'teal',
        call: 'Commercial humanoid pilots (XPeng & rivals) expand beyond factory demos into logistics & retail',
        chancePct: 62,
        driver: 'Dec 2026 industry capex signals + compact multimodal models.',
        action: 'Track edge vision/voice APIs for construction & warehouse tools.',
      },
      {
        domain: 'Global Geopolitics',
        tone: 'amber',
        call: 'Persistent multipolar friction (US–Cuba, Hormuz shipping, AI chip curbs) keeps supply chains regionalizing',
        chancePct: 74,
        driver: '2026 conflict trajectory & export-control escalation.',
        action: 'Build resilient India-first SaaS economics independent of fragile logistics.',
      },
      {
        domain: 'Open-Weight Parity',
        tone: 'blue',
        call: 'Self-hosted open-weight models match 2026 frontier quality at <15% inference cost',
        chancePct: 83,
        driver: 'Rapid distillation, quantization & sovereign cloud buildout.',
        action: 'Design every app with pluggable open-weight backend support.',
      },
      {
        domain: 'Climate Resilience',
        tone: 'gold',
        call: 'Extreme North India winter fog + monsoon surges push demand for weather-aware field ops SaaS',
        chancePct: 79,
        driver: 'Repeated Indo-Gangetic inversion & precipitation variance.',
        action: 'Integrate automated weather-delay alerts inside Sitepulse.',
      },
    ],
    '5y': [
      {
        domain: 'AI + Bio + Robotics',
        tone: 'blue',
        call: 'Autonomous multi-agent enterprises run routine back-office ops while humans steer trust & distribution',
        chancePct: 76,
        driver: 'Compounding reasoning, cost drops, and tool-use protocols.',
        action: 'Own proprietary customer data, local distribution (UP/India), and trust.',
      },
      {
        domain: 'Space & Reusable Launch',
        tone: 'gold',
        call: 'Fully reusable super-heavy launches (post-Starship Flight 16 catch) slash orbit costs >5×',
        chancePct: 72,
        driver: 'Verified Dec 21 double-catch milestone by SpaceX.',
        action: 'Expect boom in satellite connectivity & Earth-observation analytics.',
      },
      {
        domain: 'Digital Sovereignty',
        tone: 'teal',
        call: 'National AI stacks, DPDP-grade privacy, and local open-weight models dominate regulated sectors',
        chancePct: 79,
        driver: 'IndiaAI / MeitY momentum & corporate model-theft anxiety.',
        action: 'Support self-hosted / open-weight options for healthcare & govt tenders.',
      },
      {
        domain: 'Climate & Urban India',
        tone: 'coral',
        call: 'Extreme seasonal swings (unseasonal cyclones, colder snaps, high winter AQI) push smart-city tech demand',
        chancePct: 83,
        driver: 'Observed North India & UP winter anomaly patterns.',
        action: 'Health, logistics & construction scheduling apps gain enduring utility.',
      },
      {
        domain: 'Synthetic Cyber Defense',
        tone: 'amber',
        call: 'AI-driven phishing & model-weight theft make continuous verification mandatory for SMBs',
        chancePct: 86,
        driver: 'Escalating zero-day automation & Dec 2026 frontier breaches.',
        action: 'Bundle audit logs, voice/callback verification & MFA into B2B tiers.',
      },
      {
        domain: 'UP / Lucknow Tech Corridor',
        tone: 'gold',
        call: 'Lucknow expands as a Tier-2 IT, biotech & healthcare AI hub tied to expressway/air links',
        chancePct: 71,
        driver: 'New international routes, UP IT/biotech investment & talent retention.',
        action: 'Keep local enterprise relationships warm for multi-year pilots.',
      },
    ],
  };

  // Inject live autoForecasts dynamically into 6h / 24h / 7d / 30d horizons!
  const autos = snapshot?.autoForecasts || [];
  const toneForDomain = (d: string): HorizonPrediction['tone'] => {
    if (/lucknow/i.test(d)) return 'gold';
    if (/global|cuba|gulf|ukraine|china/i.test(d)) return 'coral';
    if (/india/i.test(d)) return 'amber';
    if (/cyber|ai|hn/i.test(d)) return 'blue';
    return 'teal';
  };
  const toHorizonPred = (af: (typeof autos)[number]): HorizonPrediction => ({
    domain: af.domain,
    tone: toneForDomain(af.domain),
    call: af.prediction,
    chancePct: af.chancePct,
    driver: af.basis,
    action: `Resolves ${af.resolvesOn} · ${af.criteria}`,
  });

  const highAutos = autos.filter((a) => a.severity === 'high').map(toHorizonPred);
  const all24h = autos.slice(0, 12).map(toHorizonPred);
  const all7d = autos.slice(12, 26).map(toHorizonPred);
  const all30d = autos.slice(26, 36).map(toHorizonPred);

  baseHorizons['6h'] = [...baseHorizons['6h'], ...highAutos.slice(0, 6)];
  baseHorizons['24h'] = [...baseHorizons['24h'], ...all24h];
  baseHorizons['7d'] = [...baseHorizons['7d'], ...all7d];
  baseHorizons['30d'] = [...baseHorizons['30d'], ...all30d];

  return baseHorizons;
}

export const BUTTERFLY_CHAINS: ButterflyChain[] = [
  {
    id: 'bf-gemini',
    title: 'Gemini Code Breach + Chip Export Bill',
    tone: 'blue',
    steps: [
      { stage: 'Trigger', detail: 'Hacker steals code of 2 Gemini models; tougher U.S. chip export bill advances toward law.' },
      { stage: '2nd Order', detail: 'Frontier labs tighten security & API access; sovereign/open-weight demand surges.' },
      { stage: '3rd Order', detail: 'Enterprises stop trusting single-vendor AI and require audit logs + multi-model routing.' },
    ],
    opportunity: 'Pitch provider-agnostic failover, data privacy, and audit trails inside your B2B AI suite.',
  },
  {
    id: 'bf-cuba',
    title: 'U.S. Cuba Strikes → UNSC Showdown',
    tone: 'coral',
    steps: [
      { stage: 'Trigger', detail: '28 Dec Havana Harbor airstrikes trigger FAA flight pause & UN emergency session.' },
      { stage: '2nd Order', detail: 'China, Russia & allies criticize Washington; cyber-retaliation alerts stay elevated.' },
      { stage: '3rd Order', detail: 'Higher geopolitical risk premium keeps aviation, energy & cloud-security teams on edge.' },
    ],
    opportunity: 'Highlight operational resilience, offline backups, and cyber-hygiene features for clients.',
  },
  {
    id: 'bf-jan1',
    title: 'India Jan 1 Telecom & Banking Shift',
    tone: 'teal',
    steps: [
      { stage: 'Trigger', detail: 'SIM-binding for WhatsApp/Telegram, optional ≤₹500 SMS alerts, and TRAI outage rebates start 1 Jan.' },
      { stage: '2nd Order', detail: 'SMEs & families miss small debits or worry about locked accounts and unknown linked devices.' },
      { stage: '3rd Order', detail: 'Surge in search for simple checklists, reconciliation digests, and call-back fraud shields.' },
    ],
    opportunity: 'Run free WhatsApp/email readiness audits for Lucknow SMEs to feed Chatterdesk & Ledgermint.',
  },
  {
    id: 'bf-lko',
    title: 'Lucknow Cold Snap (8–9°C) + Unhealthy AQI',
    tone: 'gold',
    steps: [
      { stage: 'Trigger', detail: 'High PM2.5 meets a sharp winter drop & 80–95% morning humidity across Awadh.' },
      { stage: '2nd Order', detail: 'Morning haze/fog risks flight/train delays and increases respiratory clinic visits.' },
      { stage: '3rd Order', detail: 'Local businesses need automated patient rescheduling, field-site alerts & indoor air prep.' },
    ],
    opportunity: 'Showcase Mediqo (clinic triage/reminders) & Sitepulse (weather-aware site logs) locally.',
  },
  {
    id: 'bf-hormuz',
    title: 'Gulf / Hormuz Maritime Risk → Freight Cost',
    tone: 'coral',
    steps: [
      { stage: 'Trigger', detail: 'Naval drones & diplomatic deadlock sustain Strait of Hormuz tanker risk warnings.' },
      { stage: '2nd Order', detail: 'War-risk insurance premiums keep crude, LNG & container shipping volatile.' },
      { stage: '3rd Order', detail: 'Indian procurement teams scrutinize vendor price-lock clauses & delivery buffers.' },
    ],
    opportunity: 'Bake inflation/freight buffers into Pitchloom proposals & Vendorsure supplier scorecards.',
  },
  {
    id: 'bf-meity',
    title: 'MeitY AI Agent Draft (Due 31 Jan 2027)',
    tone: 'teal',
    steps: [
      { stage: 'Trigger', detail: '26-question Indian AI governance consultation closes end of January.' },
      { stage: '2nd Order', detail: 'Regulated clinics, finance & govt buyers demand explainability & human-in-the-loop logs.' },
      { stage: '3rd Order', detail: 'Compliant vertical SaaS wins procurement faster than black-box wrapper startups.' },
    ],
    opportunity: 'Add a 1-click "Approval & Audit Trail" badge across your entire B2B AI suite.',
  },
  {
    id: 'bf-cyber',
    title: 'AI-Assisted Zero-Days & Payment Tampering',
    tone: 'blue',
    steps: [
      { stage: 'Trigger', detail: 'Automated exploit discovery speeds up attacks on exposed APIs & invoice email threads.' },
      { stage: '2nd Order', detail: 'CERT-In issues sharper advisories around supplier bank-detail impersonation.' },
      { stage: '3rd Order', detail: 'Mid-market CFOs pay for automated callback checks & signed audit receipts.' },
    ],
    opportunity: 'Ship vendor-bank-change verification inside Ledgermint & Vendorsure.',
  },
  {
    id: 'bf-space',
    title: 'Reusable Launch Boom → Edge & Satellite Data',
    tone: 'gold',
    steps: [
      { stage: 'Trigger', detail: 'Heavy reusable rocket milestones drive launch $/kg steeply lower entering 2027.' },
      { stage: '2nd Order', detail: 'Cheaper Earth-observation imagery & rural satellite backhaul expand coverage.' },
      { stage: '3rd Order', detail: 'Tier-2/3 logistics, infra & agri monitoring apps become economically viable.' },
    ],
    opportunity: 'Watch aerial/satellite site-progress checks as a future Sitepulse differentiator.',
  },
];
