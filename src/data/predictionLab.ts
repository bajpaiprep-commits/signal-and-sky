import type { ForecastFactors } from '../lib/liveSignals';

export type LabHorizon = '1d' | '7d' | '30d' | '1y' | '50y' | '100y';

export interface LabPrediction {
  id: string;
  horizon: LabHorizon;
  domain: string;
  title: string;
  detail: string;
  targetWindow: string;
  factors: ForecastFactors;
  status: 'open' | 'verified_true' | 'partial' | 'missed';
  driver: string;
  sourceUrl?: string;
}

export interface BacktestEvent {
  id: string;
  year: string;
  span: '50y' | '100y';
  domain: string;
  event: string;
  wouldPredict: 'hit' | 'partial' | 'missed';
  modelNote: string;
  missReason: string;
  fixApplied: string;
  sourceUrl: string;
}

export interface MissPostMortem {
  id: string;
  event: string;
  assignedPct: number;
  outcome: 'Missed' | 'Blocked (True)' | 'Partial';
  category: 'Feed Blind Spot' | 'Black-Swan Shock' | 'Overconfidence' | 'HTTP 403 / Scraper' | 'Timing Drift';
  whyItFailed: string;
  upgradeApplied: string;
}

export interface ReconDossier {
  id: 'lucknow' | 'cuba' | 'gemini' | 'india';
  headline: string;
  overview: string[];
  timeline: Array<{ when: string; text: string }>;
  sources: Array<{ label: string; url: string }>;
  googleQuery: string;
}

export const RECON_DOSSIERS: Record<ReconDossier['id'], ReconDossier> = {
  lucknow: {
    id: 'lucknow',
    headline: 'Lucknow Urban, Weather, Infrastructure & Civic Intelligence',
    overview: [
      'Clean architectural 3D model spanning Hazratganj, Gomti Nagar, Bara Imambara / Vidhan Sabha, Charbagh Railway Junction, Gomti River bridges, and Chaudhary Charan Singh International Airport (Amausi / LKO). The earlier yellow dome overlay has been removed for clarity.',
      'Combines live Open-Meteo 7-day weather & US AQI / PM2.5 telemetry with 8 dedicated hyper-local Lucknow RSS feeds covering road/flyover construction, LDA & Nagar Nigam tenders, traffic/RTO/challan rules, ration/Ayushman/smart cards & passes, VIP/convoy route diversions, and airport/rail disruptions.',
    ],
    timeline: [
      { when: 'Live (4h cycle)', text: 'Open-Meteo updates Lucknow temp, wind, humidity, rain probability, and PM2.5/PM10/US AQI.' },
      { when: '31 Dec – 1 Jan', text: 'Winter morning chill (~8.5–9.5°C lows) raises dawn haze/fog visibility watch around Amausi (LKO).' },
      { when: 'Ongoing 2027', text: 'IndiGo Dubai–Lucknow connectivity, metro/flyover works, and UP biotech/IT projects drive local tender flow.' },
    ],
    sources: [
      { label: 'Open-Meteo Lucknow Weather API', url: 'https://open-meteo.com/' },
      { label: 'Google News: Lucknow Tenders & LDA', url: 'https://news.google.com/search?q=Lucknow+LDA+tender+project' },
      { label: 'Google News: Lucknow Traffic & Rules', url: 'https://news.google.com/search?q=Lucknow+traffic+rules+diversion+challan' },
      { label: 'Lucknow Airport (CCSIA) Live Search', url: 'https://www.google.com/search?q=Lucknow+Amausi+airport+flight+status' },
    ],
    googleQuery: 'Lucknow latest news infra tenders traffic rules VIP advisory',
  },
  cuba: {
    id: 'cuba',
    headline: 'U.S.–Cuba Airstrikes: Full USA (Florida) to Havana Theater Analysis',
    overview: [
      'The upgraded 3D theater now shows the complete geographic relationship between the United States (Florida peninsula, Miami/Homestead, Florida Keys, and NAS Key West — ~90 miles north), the Straits of Florida, an offshore U.S. Carrier Group position, and the entire island of Cuba (Havana Harbor, Santiago de Cuba, and Guantánamo Bay).',
      'Following the 28 December 2026 U.S. strikes on military and naval shipyard facilities in Havana Harbor, airspace reroutes, maritime caution across the Straits of Florida, and intense UN Security Council diplomatic clashes remain active. Note: arc positions are schematic geographic illustrations of the theater, not classified flight paths.',
    ],
    timeline: [
      { when: '28 Dec 2026', text: 'U.S. launched airstrikes targeting naval/military shipyard sites near Havana Harbor; FAA issued flight pauses.' },
      { when: '29 Dec 2026', text: 'Emergency UN Security Council session convened; China, Russia, and several European voices questioned legality.' },
      { when: '30–31 Dec 2026', text: 'Havana vowed defiance while diplomatic channels (including CARICOM) debate cooling measures and airspace reopening.' },
    ],
    sources: [
      { label: 'The Hindu: U.S.–Cuba Live Updates', url: 'https://www.thehindu.com/news/international/us-attacks-cuba-donald-trump-december-28-2026-live-updates/article71864419.ece' },
      { label: 'Google News: US Cuba Havana Strike Latest', url: 'https://news.google.com/search?q=US+Cuba+Havana+airstrike+UN+latest' },
      { label: 'The Guardian: World & Cuba Coverage', url: 'https://www.theguardian.com/world/cuba' },
      { label: 'Al Jazeera: Americas & Cuba Desk', url: 'https://www.aljazeera.com/where/cuba/' },
    ],
    googleQuery: 'US airstrike Cuba Havana Harbor UN Security Council latest news',
  },
  gemini: {
    id: 'gemini',
    headline: 'Google Gemini Code Breach & U.S. AI Chip Export-Control Shockwave',
    overview: [
      'In late December 2026, reports surfaced (covered by Reuters, CNBC, The Verge, and TechCrunch) of a security breach involving internal source code associated with two Google Gemini models, coinciding with an advancing U.S. AI chip export-control bill targeting advanced semiconductor shipments.',
      'Why this matters for builders and enterprises: proprietary frontier labs are tightening access controls, watermarks, and API rate/audit policies; meanwhile, enterprises are accelerating multi-provider model routing (avoiding single-LLM lock-in), local/open-weight fallback stacks, and strict secrets/audit-log hygiene.',
    ],
    timeline: [
      { when: 'Dec 2026', text: 'Confirmed reporting on unauthorized access to code tied to two Gemini models.' },
      { when: 'Late Dec 2026', text: 'Tougher U.S. AI chip export-control bill advanced without veto, tightening GPU supply-chain outlook.' },
      { when: 'Q1 2027 Forecast', text: 'Expect mandatory enterprise model-routing failover, weight signing, and accelerated open-weight adoption (Qwen / Mistral / DeepSeek).' },
    ],
    sources: [
      { label: 'Google News: Gemini Model Code Breach', url: 'https://news.google.com/search?q=Google+Gemini+model+code+breach+hack' },
      { label: 'Google Search: US AI Chip Export Bill', url: 'https://www.google.com/search?q=US+AI+chip+export+control+bill+2026' },
      { label: 'Reuters Technology Desk', url: 'https://www.reuters.com/technology/artificial-intelligence/' },
      { label: 'The Verge AI Section', url: 'https://www.theverge.com/ai-artificial-intelligence' },
      { label: 'TechCrunch AI Section', url: 'https://techcrunch.com/category/artificial-intelligence/' },
    ],
    googleQuery: 'Google Gemini code breach stolen two models Reuters CNBC',
  },
  india: {
    id: 'india',
    headline: 'India 1 Jan 2027 Digital Cutover: SIM Binding, UPI Alerts & MeitY AI Draft',
    overview: [
      'Multiple major telecom, banking, and AI regulatory transitions converge at midnight entering January 2027: active SIM-binding rules for messaging apps (WhatsApp/Telegram), bank SMS alert threshold shifts (optional SMS for ≤₹500 debits), TRAI 24-hour outage rebate enforcement, and MeitY’s 26-question AI agent consultation closing 31 January 2027.',
      'For Indian SMEs and SaaS founders, this creates an immediate education and compliance gap: missed small UPI alerts, linked-device confusion, and rising demand for maker-checker audit logs.',
    ],
    timeline: [
      { when: '31 Dec 2026', text: 'Belated/revised ITR AY 2026–27 filing window closes.' },
      { when: '1 Jan 2027', text: 'DoT SIM-binding, ≤₹500 bank alert threshold changes & TRAI telecom outage rebates take effect.' },
      { when: '31 Jan 2027', text: 'MeitY 26-question AI governance draft consultation closes on MyGov InnovateIndia.' },
    ],
    sources: [
      { label: 'MyGov: MeitY AI Consultation', url: 'https://innovateindia.mygov.in/ai-consultation/' },
      { label: 'Google News: India SIM Binding 1 Jan', url: 'https://news.google.com/search?q=India+WhatsApp+SIM+binding+UPI+500+SMS+January+2027' },
      { label: 'RBI Press Releases', url: 'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx' },
      { label: 'TRAI Official Portal', url: 'https://www.trai.gov.in/' },
    ],
    googleQuery: 'India Jan 1 2027 SIM binding UPI 500 SMS TRAI outage rebate',
  },
};

export const LAB_HORIZON_PREDICTIONS: LabPrediction[] = [
  // NEXT DAY (1d)
  {
    id: 'LAB-1D-SKY',
    horizon: '1d',
    domain: 'Astronomy',
    title: 'Moon–Venus–Spica pre-dawn alignment visible from Lucknow',
    detail: 'Deterministic orbital mechanics lock waning Moon near Venus & Spica before sunrise (clearer away from low-lying fog).',
    targetWindow: '31 Dec 2026 – 1 Jan 2027',
    factors: { science: 99, ml: 98, astronomy: 99, astrology: 88 },
    status: 'open',
    driver: 'NASA SKYCAL / astronomy-engine orbital ephemeris.',
    sourceUrl: 'https://www.google.com/search?q=Moon+Venus+Spica+conjunction+December+2026',
  },
  {
    id: 'LAB-1D-LKO',
    horizon: '1d',
    domain: 'Lucknow / Weather',
    title: 'Early-morning cold snap (≤10°C) & moderate/unhealthy haze at Amausi (LKO)',
    detail: 'High surface humidity + weak winds trap particulates near ground, risking brief delayed dawn departures.',
    targetWindow: '31 Dec 2026 morning',
    factors: { science: 86, ml: 84, astronomy: 60, astrology: 58 },
    status: 'open',
    driver: 'Open-Meteo 7-day forecast + winter inversion base rate.',
  },
  // 1 WEEK (7d)
  {
    id: 'LAB-7D-IND',
    horizon: '7d',
    domain: 'India Rules',
    title: 'High public search spike on WhatsApp SIM-binding & ≤₹500 UPI alert settings',
    detail: 'New 1 Jan banking/telecom cutovers prompt widespread consumer & SME troubleshooting during week 1 of January.',
    targetWindow: '1–7 Jan 2027',
    factors: { science: 90, ml: 86, astronomy: 50, astrology: 62 },
    status: 'open',
    driver: 'Confirmed DoT / RBI / TRAI effective date.',
  },
  {
    id: 'LAB-7D-QUAD',
    horizon: '7d',
    domain: 'Astronomy',
    title: 'Quadrantid meteor shower peaks ~4 Jan under favorable dark-sky Moon',
    detail: 'Pre-New-Moon darkness improves hourly zenith rates for observers outside heavy city smog.',
    targetWindow: '3–4 Jan 2027',
    factors: { science: 97, ml: 94, astronomy: 99, astrology: 76 },
    status: 'open',
    driver: 'Annual Earth crossing of asteroid 2003 EH1 debris stream.',
    sourceUrl: 'https://www.google.com/search?q=Quadrantid+meteor+shower+January+2027+peak',
  },
  // 1 MONTH (30d)
  {
    id: 'LAB-30D-MEITY',
    horizon: '30d',
    domain: 'AI Policy / India',
    title: 'Strong industry submissions & agent-liability debate before MeitY 31 Jan deadline',
    detail: 'Enterprise SaaS founders and banks push for graded liability & clear breach-disclosure windows.',
    targetWindow: 'January 2027',
    factors: { science: 92, ml: 84, astronomy: 52, astrology: 64 },
    status: 'open',
    driver: 'MyGov 26-question draft deadline.',
    sourceUrl: 'https://innovateindia.mygov.in/ai-consultation/',
  },
  {
    id: 'LAB-30D-AI',
    horizon: '30d',
    domain: 'AI & Cyber',
    title: 'Surge in multi-LLM routers & self-hosted open-weight fallbacks post-Gemini breach',
    detail: 'Engineering teams stop hard-coding a single frontier API slug and add audit logging.',
    targetWindow: 'January 2027',
    factors: { science: 82, ml: 80, astronomy: 48, astrology: 58 },
    status: 'open',
    driver: 'December model-breach reporting + export-control bill momentum.',
  },
  // 1 YEAR (1y)
  {
    id: 'LAB-1Y-AGENT',
    horizon: '1y',
    domain: 'AI Economy',
    title: 'Vertical domain AI copilots (clinics, AP/invoices, tenders, site ops) beat generic chatbots in SME ARR',
    detail: 'Audited workflow ROI & WhatsApp/email integrations dominate small-business AI spend in India & globally.',
    targetWindow: '2027 Full Year',
    factors: { science: 84, ml: 81, astronomy: 50, astrology: 66 },
    status: 'open',
    driver: 'Multi-year enterprise adoption curve + MCP/A2A standardization.',
  },
  {
    id: 'LAB-1Y-LKO',
    horizon: '1y',
    domain: 'Lucknow Growth',
    title: 'Lucknow airport, biotech & outer-ring commercial corridors lift local IT/healthcare SaaS pilots',
    detail: 'Expanded international air connectivity + UP infrastructure capex push tier-2 digitization.',
    targetWindow: '2027',
    factors: { science: 78, ml: 75, astronomy: 50, astrology: 63 },
    status: 'open',
    driver: 'UP capital expenditure & aviation expansion trend.',
  },
  // 50 YEARS (2026 -> 2076)
  {
    id: 'LAB-50Y-CLEAN',
    horizon: '50y',
    domain: 'Energy & Climate',
    title: 'Solar + storage + fission/fusion replace majority of global coal & oil baseload',
    detail: 'Wright’s Law battery/solar learning curves make clean electricity far cheaper than fossil extraction long before 2076.',
    targetWindow: '2026–2076',
    factors: { science: 92, ml: 86, astronomy: 70, astrology: 62 },
    status: 'open',
    driver: 'Learning-curve economics + global grid decarbonization physics.',
  },
  {
    id: 'LAB-50Y-SPACE',
    horizon: '50y',
    domain: 'Space & Astronomy',
    title: 'Permanent crewed lunar base & multiple uncrewed/crewed Mars expeditions established',
    detail: 'Reusable super-heavy launch cuts $/kg dramatically, unlocking cislunar fuel depots, telescopes & manufacturing.',
    targetWindow: '2035–2076',
    factors: { science: 86, ml: 76, astronomy: 92, astrology: 65 },
    status: 'open',
    driver: 'Post-Starship reusability curve + Artemis/international lunar roadmaps.',
  },
  {
    id: 'LAB-50Y-LONGEVITY',
    horizon: '50y',
    domain: 'Science & Bio',
    title: 'AI-designed protein & gene therapies convert many fatal cancers & rare diseases into chronic manageable care',
    detail: 'Combining structural biology models with high-throughput wet labs compresses drug discovery timelines by 5–10×.',
    targetWindow: '2030–2076',
    factors: { science: 88, ml: 85, astronomy: 45, astrology: 60 },
    status: 'open',
    driver: 'AlphaFold/biologics trajectory + falling gene-sequencing costs.',
  },
  {
    id: 'LAB-50Y-CLIMATE-UP',
    horizon: '50y',
    domain: 'Lucknow / Climate',
    title: 'Indo-Gangetic plain faces hotter summers & sharper monsoon/winter-fog swings requiring adaptive cooling & drainage',
    detail: 'IPCC South Asia projections consistently show rising wet-bulb stress and extreme short-duration rainfall events.',
    targetWindow: '2030–2076',
    factors: { science: 91, ml: 88, astronomy: 64, astrology: 58 },
    status: 'open',
    driver: 'Climate physics models (CMIP6) for North India.',
  },
  // 100 YEARS (2026 -> 2126)
  {
    id: 'LAB-100Y-STARS',
    horizon: '100y',
    domain: 'Astronomy (Locked)',
    title: 'Multiple total solar eclipses, Halley’s Comet return (2061 & ~2134 approach) & outer-planet alignments precisely scheduled',
    detail: 'Celestial mechanics remain the ONLY domain where 100-year predictions routinely achieve near-100% mathematical accuracy.',
    targetWindow: '2026–2126',
    factors: { science: 99, ml: 99, astronomy: 100, astrology: 88 },
    status: 'open',
    driver: 'Newtonian/GR orbital ephemeris integration.',
  },
  {
    id: 'LAB-100Y-COMP',
    horizon: '100y',
    domain: 'AI & Civilization',
    title: 'Compute, robotics & synthetic biology become background utilities like electricity and clean water today',
    detail: 'Economic value shifts heavily toward physical energy, land, mineral access, verified human trust, and cultural meaning.',
    targetWindow: '2050–2126',
    factors: { science: 80, ml: 74, astronomy: 55, astrology: 68 },
    status: 'open',
    driver: '250-year technological S-curve & thermodynamic scaling.',
  },
  {
    id: 'LAB-100Y-SOLAR',
    horizon: '100y',
    domain: 'Space & Science',
    title: 'Sun completes ~9 full 11-year solar cycles (Cycles 26–34) with ≥3 severe Carrington-class geomagnetic risk windows',
    detail: 'Statistical space-weather recurrence implies power grids and satellite constellations will need hardened shielding.',
    targetWindow: '2026–2126',
    factors: { science: 91, ml: 87, astronomy: 95, astrology: 72 },
    status: 'open',
    driver: 'Historical 400-year sunspot cycle statistics.',
  },
  {
    id: 'LAB-100Y-DEMOGRAPH',
    horizon: '100y',
    domain: 'India & Global',
    title: 'Global population peaks & plateaus while India remains a primary talent, digital-infra & manufacturing anchor',
    detail: 'UN demographic fertility projections strongly constrain 50–100y population shape relative to short-term geopolitics.',
    targetWindow: '2050–2126',
    factors: { science: 88, ml: 84, astronomy: 42, astrology: 61 },
    status: 'open',
    driver: 'UN World Population Prospects cohort mathematics.',
  },
];

export const HISTORICAL_BACKTEST: BacktestEvent[] = [
  {
    id: 'BT-1929', year: '1929', span: '100y', domain: 'Economy',
    event: 'Wall Street Crash & Great Depression',
    wouldPredict: 'partial',
    modelNote: 'Credit/margin leverage ratios flagged bubble risk; exact crash day unpredictable.',
    missReason: 'Timing Drift — crowd panic cascades defy point-date calls.',
    fixApplied: 'Assign 6–18 month risk windows instead of exact crash dates.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Wall_Street_Crash_of_1929',
  },
  {
    id: 'BT-1945', year: '1945', span: '100y', domain: 'Science / War',
    event: 'End of WWII & Dawn of Nuclear Age',
    wouldPredict: 'partial',
    modelNote: 'Fission physics published 1938–39 signaled energy leap; exact military deployment remained secret.',
    missReason: 'Feed Blind Spot — classified state decisions are invisible to public RSS.',
    fixApplied: 'Explicitly widen tail-risk bars when classified military tension spikes.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Nuclear_age',
  },
  {
    id: 'BT-1957', year: '1957', span: '100y', domain: 'Space',
    event: 'Sputnik 1 Opens the Space Age',
    wouldPredict: 'hit',
    modelNote: 'Rocket physics + Cold War IGY announcements clearly signaled imminent orbital launch.',
    missReason: 'None — clear convergence of science & public policy.',
    fixApplied: 'Keep high weight on public engineering milestones & agency budgets.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Sputnik_1',
  },
  {
    id: 'BT-1969', year: '1969', span: '100y', domain: 'Astronomy / Space',
    event: 'Apollo 11 Moon Landing',
    wouldPredict: 'hit',
    modelNote: 'Orbital mechanics + Apollo 8–10 progression gave >90% odds within the decade.',
    missReason: 'None — deterministic engineering ladder + orbital windows.',
    fixApplied: 'Track stepped mission milestones (e.g., Starship Flight 16 catch).',
    sourceUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
  },
  {
    id: 'BT-1989', year: '1989', span: '50y', domain: 'Geopolitics',
    event: 'Fall of the Berlin Wall & USSR Dissolution (1991)',
    wouldPredict: 'partial',
    modelNote: 'Economic stagnation data signaled structural strain; sudden peaceful opening surprised experts.',
    missReason: 'Overconfidence in status quo persistence.',
    fixApplied: 'Never assign <5% to regime/policy reversals during high economic stress.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Fall_of_the_Berlin_Wall',
  },
  {
    id: 'BT-1991', year: '1991', span: '50y', domain: 'India Economy',
    event: 'India Economic Liberalization',
    wouldPredict: 'hit',
    modelNote: 'Severe BoP reserve crisis made structural reform highly probable.',
    missReason: 'None — observable macro constraint triggered predictable reform.',
    fixApplied: 'Track fiscal/regulatory deadlines as high-confidence catalysts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Economic_liberalisation_in_India',
  },
  {
    id: 'BT-2007', year: '2007', span: '50y', domain: 'Digital Ecosystem',
    event: 'Smartphone Revolution (iPhone → Android)',
    wouldPredict: 'hit',
    modelNote: 'Moore’s Law + battery density + 3G rollout converged cleanly.',
    missReason: 'None — hardware cost-curve convergence is highly forecastable.',
    fixApplied: 'Weight hardware/token cost drops heavily in 5–50y builder forecasts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/IPhone_(1st_generation)',
  },
  {
    id: 'BT-2016', year: '2016', span: '50y', domain: 'India Digital',
    event: 'UPI Launch & Digital Public Infrastructure Boom',
    wouldPredict: 'hit',
    modelNote: 'Aadhaar + smartphone penetration + NPCI rails strongly favored instant zero-friction payments.',
    missReason: 'Underestimated total speed (adoption outpaced linear ML models).',
    fixApplied: 'Apply S-curve exponential adoption bounds instead of linear trends.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Unified_Payments_Interface',
  },
  {
    id: 'BT-2020', year: '2020', span: '50y', domain: 'Health / Black Swan',
    event: 'COVID-19 Global Pandemic',
    wouldPredict: 'missed',
    modelNote: 'Epidemiologists knew "a pandemic will occur," but exact timing & lockdown speed caught static models off guard.',
    missReason: 'Black-Swan Shock + lagging early public-health signal feeds.',
    fixApplied: 'Monitor multi-country breaking alert spikes every 4 hours & auto-catch misses.',
    sourceUrl: 'https://en.wikipedia.org/wiki/COVID-19_pandemic',
  },
  {
    id: 'BT-2022', year: '2022', span: '50y', domain: 'AI Industry',
    event: 'ChatGPT & Generative AI Inflection',
    wouldPredict: 'hit',
    modelNote: 'Transformer scaling laws (2020) + arXiv preprints clearly signaled step-change capability.',
    missReason: 'Underestimated viral consumer UX speed.',
    fixApplied: 'Keep arXiv cs.AI/cs.CL + Hacker News velocity in live daily pipeline.',
    sourceUrl: 'https://en.wikipedia.org/wiki/ChatGPT',
  },
  {
    id: 'BT-2026-CUBA', year: '2026', span: '50y', domain: 'Geopolitics',
    event: '28 Dec U.S. Airstrikes on Havana Harbor, Cuba',
    wouldPredict: 'missed',
    modelNote: 'Our v1 snapshot only polled AI, Space Weather, and BTC — zero geopolitical feeds.',
    missReason: 'Feed Blind Spot — fixed immediately by expanding to 40+ global feeds.',
    fixApplied: 'Added BBC, Guardian, Al Jazeera, NYT, DW, France 24, GNews Americas & Catch-Up Queue.',
    sourceUrl: 'https://www.thehindu.com/news/international/us-attacks-cuba-donald-trump-december-28-2026-live-updates/article71864419.ece',
  },
];

export const MISS_POST_MORTEMS: MissPostMortem[] = [
  {
    id: 'PM-CUBA',
    event: '28 Dec 2026 U.S. airstrikes on Cuba (not forecasted in v1)',
    assignedPct: 0,
    outcome: 'Missed',
    category: 'Feed Blind Spot',
    whyItFailed: 'Initial app only checked AI/Space/BTC and lacked global conflict/Americas RSS feeds.',
    upgradeApplied: 'Added 11 global/geopolitical feeds + 4-hour cron + automatic Catch-Up Queue.',
  },
  {
    id: 'PM-WF-A2',
    event: 'world-forecast A2 call (20–21 Dec benchmark miss)',
    assignedPct: 68,
    outcome: 'Missed',
    category: 'Overconfidence',
    whyItFailed: 'Over-weighted short-term directional narrative without checking base-rate mean reversion.',
    upgradeApplied: 'Blended ML base-rate anchoring into every forecast; capped non-deterministic calls below 92%.',
  },
  {
    id: 'PM-WF-H3',
    event: 'world-forecast H3 & H4 blocked by HTTP 403',
    assignedPct: 75,
    outcome: 'Blocked (True)',
    category: 'HTTP 403 / Scraper',
    whyItFailed: 'Single fragile news source returned 403 during automated resolution, falsely leaving call unresolved.',
    upgradeApplied: 'Switched to multi-source redundant RSS (e.g., replaced IE 403 & VentureBeat 429) with health matrix.',
  },
  {
    id: 'PM-LKO-GRANULAR',
    event: 'Hyper-local Lucknow tenders, rules, cards & VIP diversions missed',
    assignedPct: 0,
    outcome: 'Missed',
    category: 'Feed Blind Spot',
    whyItFailed: 'Single generic "Lucknow" query crowded out tenders, RTO rules, passes & VIP route orders.',
    upgradeApplied: 'Added 8 dedicated Lucknow RSS streams + guaranteed 150-item Lucknow slice + #/lucknow tab.',
  },
];
