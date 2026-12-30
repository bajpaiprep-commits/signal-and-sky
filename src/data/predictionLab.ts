import type { ForecastFactors } from '../lib/liveSignals';

export type LabHorizon = '1d' | '7d' | '30d' | '1y' | '50y' | '100y' | '500y' | '1000y' | '5000y';

export interface LabPrediction {
  id: string;
  horizon: LabHorizon;
  domain: string;
  title: string;
  detail: string;
  deepAnalysis?: string[];
  regions?: string[];
  targetWindow: string;
  factors: ForecastFactors;
  expBoostPct?: number; // difference when switching Exponential/S-curve vs Linear model
  status: 'open' | 'verified_true' | 'partial' | 'missed';
  driver: string;
  sourceUrl?: string;
  sources?: Array<{ label: string; url: string }>;
}

export interface BacktestEvent {
  id: string;
  year: string;
  span: '50y' | '100y' | '5000y';
  domain: string;
  event: string;
  wouldPredict: 'hit' | 'partial' | 'missed';
  modelNote: string;
  missReason: string;
  fixApplied: string;
  sourceUrl: string;
}

export interface ExoplanetTarget {
  name: string;
  distance: string;
  system: string;
  chemTravel: string;
  laserSail01c: string;
  biosignatureChance500y: number;
  habitationWindow: string;
  keyChallenge: string;
}

export interface ExponentialPoint {
  era: string;
  linearIndex: number;
  exponentialIndex: number;
  kardashev: string;
  note: string;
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
      'Following the 28 December 2026 U.S. strikes on military and naval shipyard facilities in Havana Harbor, airspace reroutes, maritime caution across the Straits of Florida, and intense UN Security Council diplomatic clashes remain active. Arc positions are schematic geographic illustrations, not classified flight paths.',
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
      { when: 'Q1 2027 Forecast', text: 'Expect mandatory enterprise model-routing failover, weight signing, and accelerated open-weight adoption.' },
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
    id: 'LAB-1D-SKY', horizon: '1d', domain: 'Astronomy',
    title: 'Moon–Venus–Spica pre-dawn alignment visible from Lucknow',
    detail: 'Deterministic orbital mechanics lock waning Moon near Venus & Spica before sunrise (clearer away from low-lying fog).',
    deepAnalysis: [
      'Orbital ephemerides calculated via JPL/VSOP87 equations pin the waning crescent Moon visually close to Venus and the bright star Spica in Virgo before dawn over Lucknow (26.85°N, 80.95°E).',
      'Uncertainty comes strictly from local low-level boundary-layer haze/fog rather than sky geometry — celestial timing itself is >99.9% locked.',
    ],
    regions: ['Lucknow / UP', 'Northern Hemisphere'],
    targetWindow: '31 Dec 2026 – 1 Jan 2027',
    factors: { science: 99, ml: 98, astronomy: 99, astrology: 88 },
    expBoostPct: 0,
    status: 'open',
    driver: 'NASA SKYCAL / astronomy-engine orbital ephemeris.',
    sourceUrl: 'https://www.google.com/search?q=Moon+Venus+Spica+conjunction+December+2026',
  },
  {
    id: 'LAB-1D-LKO', horizon: '1d', domain: 'Lucknow / Weather',
    title: 'Early-morning cold snap (≤10°C) & moderate/unhealthy haze at Amausi (LKO)',
    detail: 'High surface humidity + weak winds trap particulates near ground, risking brief delayed dawn departures.',
    deepAnalysis: [
      'Radiative ground cooling across the Indo-Gangetic plain creates temperature inversions that suppress vertical mixing, trapping PM2.5 particles near surface level.',
      'Combined with relative humidity above 80%, dawn fog pockets frequently reduce runway visibility at Chaudhary Charan Singh International Airport (LKO).',
    ],
    regions: ['Lucknow / UP', 'North India'],
    targetWindow: '31 Dec 2026 morning',
    factors: { science: 86, ml: 84, astronomy: 60, astrology: 58 },
    expBoostPct: 1,
    status: 'open',
    driver: 'Open-Meteo 7-day forecast + winter inversion base rate.',
  },
  // 1 WEEK (7d)
  {
    id: 'LAB-7D-IND', horizon: '7d', domain: 'India Rules',
    title: 'High public search spike on WhatsApp SIM-binding & ≤₹500 UPI alert settings',
    detail: 'New 1 Jan banking/telecom cutovers prompt widespread consumer & SME troubleshooting during week 1 of January.',
    deepAnalysis: [
      'Regulatory cutovers that alter daily consumer habits (SMS alerts, linked messaging devices) reliably generate sharp 7-day query spikes as banks and telcos enforce defaults.',
      'Opportunity: publishing plain-language Hindi/English checklists drives high organic attention for compliance & WhatsApp SaaS builders.',
    ],
    regions: ['India'],
    targetWindow: '1–7 Jan 2027',
    factors: { science: 90, ml: 86, astronomy: 50, astrology: 62 },
    expBoostPct: 2,
    status: 'open',
    driver: 'Confirmed DoT / RBI / TRAI effective date.',
  },
  {
    id: 'LAB-7D-QUAD', horizon: '7d', domain: 'Astronomy',
    title: 'Quadrantid meteor shower peaks ~4 Jan under favorable dark-sky Moon',
    detail: 'Pre-New-Moon darkness improves hourly zenith rates for observers outside heavy city smog.',
    deepAnalysis: [
      'Each early January, Earth passes through the dense debris stream of asteroid 2003 EH1. The Quadrantids produce sharp peaks lasting only ~6 hours.',
      'Because the New Moon arrives on 7 Jan 2027, minimal lunar glare allows crisp pre-dawn meteor counts from dark sites.',
    ],
    regions: ['Northern Hemisphere', 'India'],
    targetWindow: '3–4 Jan 2027',
    factors: { science: 97, ml: 94, astronomy: 99, astrology: 76 },
    expBoostPct: 0,
    status: 'open',
    driver: 'Annual Earth crossing of asteroid 2003 EH1 debris stream.',
    sourceUrl: 'https://www.google.com/search?q=Quadrantid+meteor+shower+January+2027+peak',
  },
  // 1 MONTH (30d)
  {
    id: 'LAB-30D-MEITY', horizon: '30d', domain: 'AI Policy / India',
    title: 'Strong industry submissions & agent-liability debate before MeitY 31 Jan deadline',
    detail: 'Enterprise SaaS founders and banks push for graded liability & clear breach-disclosure windows.',
    deepAnalysis: [
      'MeitY’s 26-question AI consultation sets the foundation for India’s 2027–2028 AI regulatory rules. Recent high-profile model breaches increase pressure for auditability and breach-reporting timelines.',
    ],
    regions: ['India'],
    targetWindow: 'January 2027',
    factors: { science: 92, ml: 84, astronomy: 52, astrology: 64 },
    expBoostPct: 3,
    status: 'open',
    driver: 'MyGov 26-question draft deadline.',
    sourceUrl: 'https://innovateindia.mygov.in/ai-consultation/',
  },
  {
    id: 'LAB-30D-AI', horizon: '30d', domain: 'AI & Cyber',
    title: 'Surge in multi-LLM routers & self-hosted open-weight fallbacks post-Gemini breach',
    detail: 'Engineering teams stop hard-coding a single frontier API slug and add audit logging.',
    deepAnalysis: [
      'Single-vendor API outages, sudden price changes, and security incidents accelerate enterprise adoption of abstraction gateways supporting both frontier APIs and local open-weight models.',
    ],
    regions: ['Global', 'USA', 'India'],
    targetWindow: 'January 2027',
    factors: { science: 82, ml: 80, astronomy: 48, astrology: 58 },
    expBoostPct: 6,
    status: 'open',
    driver: 'December model-breach reporting + export-control bill momentum.',
  },
  // 1 YEAR (2027) — expanded from 2 -> 8 rich predictions!
  {
    id: 'LAB-1Y-AGENT', horizon: '1y', domain: 'AI Economy',
    title: 'Vertical domain AI copilots (clinics, AP/invoices, tenders, site ops) beat generic chatbots in SME ARR',
    detail: 'Audited workflow ROI & WhatsApp/email integrations dominate small-business AI spend in India & globally.',
    deepAnalysis: [
      'Generic chat wrappers face steep commoditization as frontier labs absorb basic chat features. In contrast, vertical copilots tied to regulated records (GST invoices, clinic schedules, govt tenders, field logs) command sticky recurring revenue.',
      'Exponential curve note: falling token prices (often 3–10× cheaper per year for equal quality) unlock full back-office agent loops inside small businesses that previously could not afford automation.',
    ],
    regions: ['India', 'Global'],
    targetWindow: '2027 Full Year',
    factors: { science: 84, ml: 81, astronomy: 50, astrology: 66 },
    expBoostPct: 7,
    status: 'open',
    driver: 'Multi-year enterprise adoption curve + MCP/A2A standardization.',
    sources: [{ label: 'Google Search: Vertical AI SaaS trends 2027', url: 'https://www.google.com/search?q=vertical+AI+agents+SME+adoption+2027' }],
  },
  {
    id: 'LAB-1Y-LKO', horizon: '1y', domain: 'Lucknow Growth',
    title: 'Lucknow airport, biotech & outer-ring commercial corridors lift local IT/healthcare SaaS pilots',
    detail: 'Expanded international air connectivity + UP infrastructure capex push tier-2 digitization.',
    deepAnalysis: [
      'Lucknow uniquely combines a state capital administrative hub, RDSO (Indian Railways HQ), CDRI/NBRI/SGPGI biotech institutes, UP Defence Industrial Corridor node, and StartInUP policy grants — lowering operating costs while keeping talent accessible.',
    ],
    regions: ['Lucknow / UP', 'India'],
    targetWindow: '2027',
    factors: { science: 78, ml: 75, astronomy: 50, astrology: 63 },
    expBoostPct: 5,
    status: 'open',
    driver: 'UP capital expenditure & aviation expansion trend.',
  },
  {
    id: 'LAB-1Y-GEO', horizon: '1y', domain: 'Global Geopolitics',
    title: 'Persistent multipolar tension (US–Cuba, Hormuz shipping, chip controls) accelerates supply-chain regionalization',
    detail: 'Energy, aviation insurance & semiconductor sourcing stay split into overlapping blocs through 2027.',
    deepAnalysis: [
      'Historical conflict persistence data shows major airstrikes and export-control laws rarely normalize inside 12 months. Expect higher demand for resilient local manufacturing (India, Southeast Asia, Mexico) and sovereign cloud infrastructure.',
    ],
    regions: ['USA', 'Cuba', 'Middle East', 'China', 'India', 'Europe'],
    targetWindow: '2027',
    factors: { science: 79, ml: 74, astronomy: 48, astrology: 61 },
    expBoostPct: 2,
    status: 'open',
    driver: '2026 conflict baseline + U.S. chip export bill trajectory.',
  },
  {
    id: 'LAB-1Y-SPACE', horizon: '1y', domain: 'Space & Launch',
    title: 'Reusable heavy rockets & Indian private satellites (post-Vikram-1) expand EO analytics & connectivity',
    detail: 'Lower launch cadence costs fuel faster satellite constellations, agricultural imaging & disaster alerts.',
    deepAnalysis: [
      'India’s space startup funding hit a record ~$350M in CY26, alongside major reusable launch progress globally. Earth-observation (EO) SaaS analytics is one of the fastest ways software builders monetize space data without building rockets.',
    ],
    regions: ['India', 'USA', 'Global'],
    targetWindow: '2027',
    factors: { science: 86, ml: 82, astronomy: 89, astrology: 62 },
    expBoostPct: 8,
    status: 'open',
    driver: 'ISpA CY26 funding peak + reusable launch milestones.',
  },
  {
    id: 'LAB-1Y-GOVT', horizon: '1y', domain: 'Govt Innovation',
    title: 'India scales non-dilutive iDEX, Railways RailTech & IndiaAI pilot grants across Q1–Q4 2027',
    detail: 'Defence indigenization, winter-fog rail safety (RDSO Lucknow), and AI governance priorities unlock fresh cohorts.',
    deepAnalysis: [
      'Following CSIC 2.0 (launched Dec 2026), ₹5.25 Cr IndiaAI challenges, and ongoing iDEX/Railways funding, 2027 will reward builders who target published problem statements rather than generic consumer apps.',
    ],
    regions: ['India', 'Lucknow / UP'],
    targetWindow: '2027',
    factors: { science: 85, ml: 80, astronomy: 50, astrology: 60 },
    expBoostPct: 6,
    status: 'open',
    driver: 'Active MoD/Railways/MeitY procurement mandates.',
  },
  {
    id: 'LAB-1Y-OPENWT', horizon: '1y', domain: 'AI / Compute',
    title: 'Open-weight models match 2026 proprietary frontier accuracy at <15% inference cost',
    detail: 'Distillation, quantization & specialized edge chips shift huge volumes of routine AI traffic off cloud monopolies.',
    deepAnalysis: [
      'If algorithmic efficiency keeps compounding alongside hardware gains (a ~2–4× annual efficiency gain observed since 2022), tasks that cost $10 in 2025 collapse below $0.50 in 2027 — classic exponential disruption.',
    ],
    regions: ['Global', 'India', 'China', 'USA', 'Europe'],
    targetWindow: '2027',
    factors: { science: 83, ml: 84, astronomy: 45, astrology: 58 },
    expBoostPct: 11,
    status: 'open',
    driver: 'LLM distillation & inference optimization curve.',
  },
  {
    id: 'LAB-1Y-CYBER', horizon: '1y', domain: 'Cyber & Defense',
    title: 'AI-assisted phishing & automated vulnerability hunting force SMEs into continuous verification',
    detail: 'Voice-clone scams and invoice bank-detail tampering accelerate demand for callback & audit-trail software.',
    deepAnalysis: [
      'As automated exploit discovery accelerates, defense must shift from annual audits to continuous monitoring, cryptographic signing, and human-in-the-loop payment confirmations.',
    ],
    regions: ['Global', 'India'],
    targetWindow: '2027',
    factors: { science: 86, ml: 83, astronomy: 46, astrology: 59 },
    expBoostPct: 9,
    status: 'open',
    driver: 'Rising CVE discovery speed + CERT-In payment alerts.',
  },
  {
    id: 'LAB-1Y-ENERGY', horizon: '1y', domain: 'Energy & Climate',
    title: 'Solar + grid-scale battery storage hits record annual installations globally & across India',
    detail: 'Deflationary battery curves beat peaker fossil plants across high-sun regions like Uttar Pradesh & Rajasthan.',
    deepAnalysis: [
      'Solar + storage follows Wright’s Law (doubling cumulative production lowers unit costs by ~20–28%), driving nonlinear adoption faster than linear government forecasts repeatedly projected over the past 15 years.',
    ],
    regions: ['India', 'China', 'Europe', 'Global'],
    targetWindow: '2027',
    factors: { science: 89, ml: 86, astronomy: 64, astrology: 56 },
    expBoostPct: 9,
    status: 'open',
    driver: 'Wright’s Law PV & Li-ion/Na-ion cost curves.',
  },
  // 50 YEARS (2026–2076)
  {
    id: 'LAB-50Y-CLEAN', horizon: '50y', domain: 'Energy & Climate',
    title: 'Solar + storage + fission/fusion replace majority of global coal & oil baseload',
    detail: 'Wright’s Law learning curves make clean electricity near-free relative to fossil extraction long before 2076.',
    deepAnalysis: [
      'Linear models from 2005 dramatically underestimated solar growth by >10×. Compounding cost declines plus industrial battery/SMR/fusion maturation point toward electricity abundance driving desalination, indoor farming, and AI compute.',
    ],
    regions: ['Global', 'India', 'China', 'Africa', 'USA', 'Europe'],
    targetWindow: '2026–2076',
    factors: { science: 92, ml: 86, astronomy: 70, astrology: 62 },
    expBoostPct: 12,
    status: 'open',
    driver: 'Learning-curve economics + global grid decarbonization physics.',
  },
  {
    id: 'LAB-50Y-SPACE', horizon: '50y', domain: 'Space & Astronomy',
    title: 'Permanent crewed lunar base & multiple crewed Mars expeditions established',
    detail: 'Reusable super-heavy launch unlocks cislunar fuel depots, lunar far-side telescopes & off-world manufacturing.',
    deepAnalysis: [
      'Once launch cost falls below ~$100–200/kg to LEO, orbital refueling turns the Moon and Mars into engineering logistics problems rather than one-off Apollo stunts.',
    ],
    regions: ['USA', 'China', 'India', 'Europe', 'Global'],
    targetWindow: '2035–2076',
    factors: { science: 86, ml: 76, astronomy: 92, astrology: 65 },
    expBoostPct: 14,
    status: 'open',
    driver: 'Post-Starship reusability curve + Artemis/ISRO/CNSA roadmaps.',
  },
  {
    id: 'LAB-50Y-LONGEVITY', horizon: '50y', domain: 'Science & Bio',
    title: 'AI-designed protein & gene therapies turn many cancers & rare diseases into chronic manageable care',
    detail: 'Structural biology AI + automated wet labs compress drug discovery timelines by 5–10×.',
    deepAnalysis: [
      'Biology is shifting from slow trial-and-error chemistry to programmable information science. Over 50 years, compounding bio-compute cycles could substantially lift healthy lifespan (healthspan).',
    ],
    regions: ['Global', 'India', 'USA', 'Europe', 'East Asia'],
    targetWindow: '2030–2076',
    factors: { science: 88, ml: 85, astronomy: 45, astrology: 60 },
    expBoostPct: 13,
    status: 'open',
    driver: 'AlphaFold/biologics trajectory + falling gene-sequencing costs.',
  },
  {
    id: 'LAB-50Y-CLIMATE-UP', horizon: '50y', domain: 'Lucknow / Climate',
    title: 'Indo-Gangetic plain faces hotter summers & sharper monsoon/winter-fog swings requiring adaptive cooling',
    detail: 'IPCC South Asia projections consistently show rising wet-bulb stress and extreme short-duration rainfall events.',
    deepAnalysis: [
      'North India’s geography traps summer heat and winter particulate inversions between the Himalayas and peninsular plateau. Urban cooling, green cover, underground drainage, and clean cooking/EV transit become existential civic infrastructure.',
    ],
    regions: ['Lucknow / UP', 'South Asia', 'India'],
    targetWindow: '2030–2076',
    factors: { science: 91, ml: 88, astronomy: 64, astrology: 58 },
    expBoostPct: 4,
    status: 'open',
    driver: 'Climate physics models (CMIP6) for North India.',
  },
  // 100 YEARS (2026–2126)
  {
    id: 'LAB-100Y-STARS', horizon: '100y', domain: 'Astronomy (Locked)',
    title: 'Total solar eclipses, Halley’s Comet (2061) & outer-planet alignments precisely locked',
    detail: 'Celestial mechanics remain the ONLY domain where 100-year predictions routinely hit near-100% accuracy.',
    deepAnalysis: [
      'Newtonian & relativistic orbital integration allows exact predictions centuries ahead — e.g., Halley’s Comet perihelion in July 2061 and planetary oppositions/eclipses down to the second.',
    ],
    regions: ['Global', 'Solar System'],
    targetWindow: '2026–2126',
    factors: { science: 99, ml: 99, astronomy: 100, astrology: 88 },
    expBoostPct: 0,
    status: 'open',
    driver: 'Deterministic orbital ephemeris integration.',
  },
  {
    id: 'LAB-100Y-COMP', horizon: '100y', domain: 'AI & Civilization',
    title: 'Compute, robotics & synthetic biology become invisible utilities like electricity & clean water',
    detail: 'Value shifts heavily toward physical energy, land, mineral access, verified human trust & cultural meaning.',
    deepAnalysis: [
      'Over 100 years, exponential compounding turns today’s sci-fi labs into mundane home infrastructure — just as 1926 telephone operators could not picture global smartphones carrying instant AI reasoning.',
    ],
    regions: ['Global'],
    targetWindow: '2050–2126',
    factors: { science: 80, ml: 74, astronomy: 55, astrology: 68 },
    expBoostPct: 16,
    status: 'open',
    driver: '250-year technological S-curve & thermodynamic scaling.',
  },
  {
    id: 'LAB-100Y-SOLAR', horizon: '100y', domain: 'Space & Science',
    title: '~9 full 11-year solar cycles (Cycles 26–34) with ≥3 severe Carrington-class geomagnetic risk windows',
    detail: 'Statistical space-weather recurrence implies power grids & megaconstellations require hardened shielding.',
    deepAnalysis: [
      'An 1859-scale coronal mass ejection hitting modern unshielded satellite constellations and HV transformers would disrupt comms globally unless proactively hardened over the coming decades.',
    ],
    regions: ['Global', 'Low Earth Orbit'],
    targetWindow: '2026–2126',
    factors: { science: 91, ml: 87, astronomy: 95, astrology: 72 },
    expBoostPct: 2,
    status: 'open',
    driver: 'Historical 400-year sunspot & geomagnetic storm statistics.',
  },
  {
    id: 'LAB-100Y-DEMOGRAPH', horizon: '100y', domain: 'India & Global',
    title: 'Global population peaks & plateaus while Africa rises as largest youth demographic & India anchors tech/industry',
    detail: 'UN cohort demographics strongly constrain 50–100y population shape relative to volatile short-term politics.',
    deepAnalysis: [
      'Current birth-rate curves indicate East Asia and Europe aging steeply, India stabilizing near ~1.4–1.6B before gentle decline, and Sub-Saharan Africa driving nearly all global workforce growth after 2050.',
    ],
    regions: ['Africa', 'India', 'East Asia', 'Europe', 'Americas'],
    targetWindow: '2050–2126',
    factors: { science: 88, ml: 84, astronomy: 42, astrology: 61 },
    expBoostPct: 1,
    status: 'open',
    driver: 'UN World Population Prospects cohort mathematics.',
  },

  // ========== 500 YEARS (2026–2526 CE) ==========
  {
    id: 'LAB-500Y-K1', horizon: '500y', domain: 'Energy / Kardashev',
    title: 'Humanity reaches Kardashev Type I (~10¹⁶–10¹⁷ W) — harvesting nearly all Earth-available solar & orbital energy',
    detail: 'With exponential ~2–3% annual energy growth, linear estimates miss this transition by centuries; Type I hits far sooner.',
    deepAnalysis: [
      'Today humanity uses ~2×10¹³ W (Kardashev ~0.73). At just 2% compounding energy growth — completely normal since the Industrial Revolution — energy consumption climbs ~20,000× in 500 years, easily crossing Type I (~1.7×10¹⁷ W) unless self-limited by efficiency or conflict.',
      'Warning / Bottleneck: waste heat on Earth’s surface forces heavy AI compute, manufacturing, and giant solar arrays off-planet into orbital space.',
    ],
    regions: ['Earth', 'Cislunar / LEO'],
    targetWindow: '2150–2526 CE',
    factors: { science: 84, ml: 72, astronomy: 76, astrology: 58 },
    expBoostPct: 24,
    status: 'open',
    driver: 'Thermodynamics + exponential energy compounding (Kardashev scale).',
    sources: [{ label: 'Wikipedia: Kardashev Scale', url: 'https://en.wikipedia.org/wiki/Kardashev_scale' }],
  },
  {
    id: 'LAB-500Y-SOLSYS', horizon: '500y', domain: 'Multi-Planetary Life',
    title: 'Self-sustaining cities on Moon & Mars + robotic/industrial hubs in Asteroid Belt & Jovian moons',
    detail: 'Off-world populations grow from outposts to multi-million-resident communities using closed-loop biospheres & fusion power.',
    deepAnalysis: [
      'Compare the pace of human reach: 1903 first flight → 1969 Moon landing took only 66 years. Over 500 years with autonomous robotic construction, in-situ ice/mineral mining, and nuclear/fusion propulsion, Mars lava-tube cities, lunar poles, and rotating O’Neill-style habitats become engineering reality.',
      'Big caveat: Mars terraforming takes centuries to millennia — pressurized underground domes come first.',
    ],
    regions: ['Moon', 'Mars', 'Asteroid Belt', 'Jupiter / Europa'],
    targetWindow: '2100–2526 CE',
    factors: { science: 82, ml: 70, astronomy: 90, astrology: 60 },
    expBoostPct: 22,
    status: 'open',
    driver: 'Exponential robotics + propulsion & resource-utilization curves.',
    sources: [{ label: 'NASA: Mars Exploration & Colonization Studies', url: 'https://science.nasa.gov/mars/' }],
  },
  {
    id: 'LAB-500Y-EXO-PROBE', horizon: '500y', domain: 'Other Star Systems',
    title: 'First relativistic robotic probes (0.1c–0.2c laser sails) reach Alpha & Proxima Centauri (4.24 ly) & transmit HD close-ups',
    detail: 'Crewed trips remain extremely difficult, but lightweight gram/kg-scale laser-pushed probes easily arrive within 20–50 years of launch.',
    deepAnalysis: [
      'Physics sets the hard speed limit (light speed c = 300,000 km/s). Proxima Centauri b sits 4.24 light-years away. Even at 0.1c, a flyby probe takes ~42 years to arrive plus 4.24 years for its radio signal to return.',
      'Breakthrough-class concepts show this requires Type-I laser array power — squarely within a 500-year horizon.',
    ],
    regions: ['Alpha Centauri', 'Proxima Centauri b', 'Deep Space'],
    targetWindow: '2150–2526 CE',
    factors: { science: 78, ml: 64, astronomy: 88, astrology: 54 },
    expBoostPct: 20,
    status: 'open',
    driver: 'Photon-sail propulsion physics + Type-I beamed power.',
    sources: [{ label: 'NASA Exoplanet Archive', url: 'https://exoplanetarchive.ipac.caltech.edu/' }],
  },
  {
    id: 'LAB-500Y-GEO-500', horizon: '500y', domain: 'Global Geopolitics',
    title: 'Nation-states reorganize into continental/orbital federations; South Asia, Africa & Americas lead Earth civilization',
    detail: 'Look back 500 years (1526: Mughal/Renaissance era → 2026: UN/AI/satellites): borders rarely survive 500 years intact.',
    deepAnalysis: [
      'Backtracking 500 years to 1526 (when the Mughal Empire began in India and sailing ships mapped Earth), almost no modern borders existed. Over the next 500 years, planetary challenges (climate, AI safety, asteroid defense, lunar mining law) push governance toward federated continental & orbital coalitions.',
      'Geographically, resource-rich temperate zones, solar belts (India, Africa, Australia, Middle East), and coastal megacities adapt through sea walls or inland relocation.',
    ],
    regions: ['India / South Asia', 'Africa', 'Americas', 'East Asia', 'Europe', 'Orbit'],
    targetWindow: '2200–2526 CE',
    factors: { science: 72, ml: 68, astronomy: 45, astrology: 60 },
    expBoostPct: 10,
    status: 'open',
    driver: '500-year historical state-longevity base rates + climate geography.',
  },
  {
    id: 'LAB-500Y-BIO-AI', horizon: '500y', domain: 'AI & Human Evolution',
    title: 'Blurring of biological & digital intelligence: dramatic healthy lifespan expansion & direct neural/AI interfaces',
    detail: 'Assuming safe alignment, humanity overcomes most infectious, genetic & aging-related mortality constraints.',
    deepAnalysis: [
      'Exponential progress in genome editing, synthetic organs, cellular reprogramming, and neural interfaces over 500 years is as profound as going from stone tools to gene therapy — making biological limits negotiable.',
      'Key tail risk (explicitly tracked!): misaligned autonomous AI, engineered pandemics, or nuclear war remain the primary Great Filter hazards before reaching maturity.',
    ],
    regions: ['Global', 'Off-World'],
    targetWindow: '2100–2526 CE',
    factors: { science: 76, ml: 70, astronomy: 44, astrology: 64 },
    expBoostPct: 26,
    status: 'open',
    driver: 'Compounding biotech + AI capability curves (minus Great Filter tail risk).',
  },
  {
    id: 'LAB-500Y-PLANET-SYS', horizon: '500y', domain: 'Exoplanet Habitability',
    title: 'Confirming whether microbial/biosignature life exists on TRAPPIST-1, Proxima b, Europa, or Enceladus',
    detail: 'Next-generation space telescopes & ocean-world drillers resolve the question of simple life inside our cosmic neighborhood.',
    deepAnalysis: [
      'Even within 500 years, spectrographic imaging of dozens of Earth-sized exoplanets will detect oxygen/methane/CO₂ disequilibria — strongly distinguishing lifeless rocks from living biospheres. Intelligent radio-emitting neighbors remain uncertain (Fermi Paradox).',
    ],
    regions: ['Solar System', 'Local Interstellar (<50 ly)'],
    targetWindow: '2050–2526 CE',
    factors: { science: 80, ml: 66, astronomy: 91, astrology: 62 },
    expBoostPct: 14,
    status: 'open',
    driver: 'Habitable Worlds Observatory & interstellar telescope interferometry.',
  },

  // ========== 1,000 YEARS (2026–3026 CE) ==========
  {
    id: 'LAB-1000Y-INTERSTELLAR', horizon: '1000y', domain: 'Other Star Systems',
    title: 'Crewed or AI-seeded interstellar missions launch toward nearby habitable-zone star systems (<15–20 ly)',
    detail: 'By 3026 CE, self-replicating probes and fusion/antimatter-assisted worldships turn nearby stars from dots into destinations.',
    deepAnalysis: [
      'Travel across light-years obeys brutal physics: without exotic faster-than-light breakthroughs (unproven!), journeys take decades to centuries per star. The realistic exponential path is sending ultra-resilient AI/embryo or longevity-enhanced crewed arks once Solar System industry scales.',
      'Even at 0.05c–0.1c, humanity can reach dozens of star systems within a single millennium — turning a single-planet species into a multi-star lineage.',
    ],
    regions: ['Alpha Centauri', 'Tau Ceti', 'TRAPPIST-1 (40 ly)', 'Deep Space'],
    targetWindow: '2400–3026 CE',
    factors: { science: 64, ml: 52, astronomy: 82, astrology: 55 },
    expBoostPct: 28,
    status: 'open',
    driver: 'Fusion/antimatter rocketry + extreme longevity / robotic-ark biology.',
    sources: [{ label: 'Wikipedia: Interstellar Travel Feasibility', url: 'https://en.wikipedia.org/wiki/Interstellar_travel' }],
  },
  {
    id: 'LAB-1000Y-MARS-TERRA', horizon: '1000y', domain: 'Terraforming / Moons',
    title: 'Thickened Mars atmosphere / magnetic-shield engineering & hollowed-asteroid habitats hold millions',
    detail: 'Full Earth-like outdoor air takes millennia, but partial pressure & greenhouse warming transform Mars’ habitability dramatically.',
    deepAnalysis: [
      'Using orbital L1 magnetic dipole shields to block solar-wind stripping plus synthetic greenhouse gases and polar ice sublimation, engineering models show measurable thickening of Mars’ atmosphere over 500–1,000 years.',
    ],
    regions: ['Mars', 'Moon', 'Titan', 'Orbital Swarms'],
    targetWindow: '2300–3026 CE',
    factors: { science: 66, ml: 54, astronomy: 84, astrology: 56 },
    expBoostPct: 19,
    status: 'open',
    driver: 'Planetary atmospheric physics + megastructure energy scaling.',
  },
  {
    id: 'LAB-1000Y-ASTRO-LOCK', horizon: '1000y', domain: 'Astronomy (Locked)',
    title: 'Earth’s axial precession shifts celestial north pole away from Polaris toward Gamma Cephei (Errai)',
    detail: 'Guaranteed by Earth’s 25,772-year gyroscopic wobble — verifiable mathematically to sub-arcsecond accuracy.',
    deepAnalysis: [
      'Polaris stops being our best North Star gradually over the next millennium. By ~3000–4000 CE, Gamma Cephei takes the mantle — demonstrating why deterministic astronomy vastly outperforms political guesswork at 1,000-year horizons.',
    ],
    regions: ['Planet Earth'],
    targetWindow: '2026–3026 CE',
    factors: { science: 99, ml: 99, astronomy: 100, astrology: 86 },
    expBoostPct: 0,
    status: 'open',
    driver: '25,772-year axial precession cycle (Milankovitch mechanics).',
  },
  {
    id: 'LAB-1000Y-GEO-EARTH', horizon: '1000y', domain: 'Earth & Governance',
    title: 'Earth shifts toward a curated "Garden/Archive Planet" while heavy industry & compute move largely into space',
    detail: 'Moving polluting energy/industrial loads off Earth restores forests, oceans & stable biosphere climate.',
    deepAnalysis: [
      'Compare back 1,000 years (1026 CE — medieval kingdoms, zero printing press, no modern chemistry). Assuming humanity navigates Great Filter risks (nuclear/bio/AI), shifting bulk energy & mining to asteroids and solar orbit relieves Earth’s ecological stress permanently.',
    ],
    regions: ['Global', 'India', 'Africa', 'Americas', 'Orbit'],
    targetWindow: '2500–3026 CE',
    factors: { science: 72, ml: 60, astronomy: 66, astrology: 60 },
    expBoostPct: 18,
    status: 'open',
    driver: 'Industrial ecology + zero-cost space solar thermodynamics.',
  },
  {
    id: 'LAB-1000Y-CULTURE', horizon: '1000y', domain: 'Language & Knowledge',
    title: 'All 2026 spoken languages evolve drastically; permanent quartz/DNA/orbital archives preserve human history',
    detail: '1,000 years ago English was unrecognizable (Old English, 1026 CE); AI translation bridges multi-century linguistic drift.',
    deepAnalysis: [
      'Digital media decays fast (bit rot in decades), so enduring civilizations encode archives on etched sapphire/quartz glass, synthetic DNA, and lunar monuments shielded from weather and EMPs.',
    ],
    regions: ['Global', 'Lunar Archives'],
    targetWindow: '2026–3026 CE',
    factors: { science: 86, ml: 78, astronomy: 58, astrology: 65 },
    expBoostPct: 10,
    status: 'open',
    driver: 'Historical linguistics + archival materials science.',
  },
  {
    id: 'LAB-1000Y-HAZARD', horizon: '1000y', domain: 'Planetary Defense',
    title: 'Active asteroid-deflection network stops city-killer impacts; supervolcano monitoring remains top geological risk',
    detail: 'Following NASA DART, kinetic & laser deflection neutralize orbital threats, while volcanic/tectonic hazards stay active.',
    deepAnalysis: [
      'Probability base rates over 1,000 years include dozens of M8+ megathrust earthquakes, at least one major VEI-7 volcanic eruption (like 1815 Tambora), and ~1–2 notable Tunguska-class meteor airbursts — all vastly more survivable with global monitoring.',
    ],
    regions: ['Global', 'Pacific Ring', 'Near-Earth Space'],
    targetWindow: '2026–3026 CE',
    factors: { science: 90, ml: 84, astronomy: 92, astrology: 58 },
    expBoostPct: 5,
    status: 'open',
    driver: 'Geological & NEO impact recurrence base rates.',
  },

  // ========== 5,000 YEARS (2026–7026 CE) ==========
  {
    id: 'LAB-5000Y-K2', horizon: '5000y', domain: 'Energy / Type II',
    title: 'Early Kardashev Type II Dyson-swarm precursors harvest meaningful fractions of total solar output (~10²⁰–10²⁶ W)',
    detail: 'At even modest compounding (1%–2% energy growth/yr), 5,000 years spans orders of magnitude beyond Earth-only civilization.',
    deepAnalysis: [
      'Look back 5,000 years to ~3000 BCE (early Indus Valley cities, bronze tools, first writing). Now project forward with exponential science instead of linear muscle power! Building self-replicating solar collectors from Mercury/asteroid metals enables planetary-scale compute, propulsion beams, and stellar-scale engineering.',
      'Limits note: fundamental physics (thermodynamics, conservation of energy, c) governs everything — exponential growth eventually meets resource/light-speed S-curve ceilings.',
    ],
    regions: ['Inner Solar System', 'Mercury Orbit', 'Earth'],
    targetWindow: '3500–7026 CE',
    factors: { science: 58, ml: 44, astronomy: 78, astrology: 55 },
    expBoostPct: 35,
    status: 'open',
    driver: 'Dyson-swarm physics + 5,000-year exponential civilizational arc.',
    sources: [{ label: 'Wikipedia: Dyson Sphere / Swarm', url: 'https://en.wikipedia.org/wiki/Dyson_sphere' }],
  },
  {
    id: 'LAB-5000Y-EXOWORLDS', horizon: '5000y', domain: 'Other Planetary Systems',
    title: 'Multiple star systems within 20–50+ light-years host permanent human-descended or synthetic-intelligence colonies',
    detail: 'Even strictly sub-light travel (0.05c–0.2c) easily crosses 50–250+ light-years over 5,000 years via hop-by-hop seeding.',
    deepAnalysis: [
      'You do NOT need faster-than-light warp drives to colonize the local galactic neighborhood in 5,000 years. At a conservative 0.05c (5% light speed), settling star-to-star in 500-year pause waves spans 100+ light-years — encompassing thousands of star systems (including TRAPPIST-1, Tau Ceti, Alpha Centauri, and hundreds of Kepler/TESS rocky exoplanets).',
      'Reality check: communication delays (years to decades each way) force each star system into an independent, sovereign civilization rather than one unified empire.',
    ],
    regions: ['Local Galactic Neighborhood (50–250 ly)'],
    targetWindow: '3000–7026 CE',
    factors: { science: 54, ml: 42, astronomy: 76, astrology: 54 },
    expBoostPct: 34,
    status: 'open',
    driver: 'Sub-light diffusion wave math across local star catalog.',
  },
  {
    id: 'LAB-5000Y-SPECIES', horizon: '5000y', domain: 'Human & Synthetic Evolution',
    title: 'Divergent planetary adaptations create distinct human/post-human lineages (low-G Mars, orbital, ocean, synthetic)',
    detail: 'Gravity differences (0.16g Moon, 0.38g Mars, 1.0g Earth) + intentional bio-engineering reshape physiology across millennia.',
    deepAnalysis: [
      'Over 5,000 years (~200 generations, even without radical longevity), separate environments plus genetic engineering produce specialized lineages suited to radiation, low gravity, deep oceans, or pure digital substrates.',
    ],
    regions: ['Earth', 'Mars', 'Exoplanets', 'Digital Realms'],
    targetWindow: '3000–7026 CE',
    factors: { science: 60, ml: 46, astronomy: 64, astrology: 56 },
    expBoostPct: 28,
    status: 'open',
    driver: 'Evolutionary biology + directed genetic engineering timelines.',
  },
  {
    id: 'LAB-5000Y-PRECESSION', horizon: '5000y', domain: 'Astronomy (Locked)',
    title: 'Cepheus (Alderamin / Deneb direction) replaces Polaris as North Star; ~450 solar cycles & Sahara monsoon shift',
    detail: 'Astronomical precession moves ~70° around the ecliptic pole; Milankovitch orbital drift slowly alters monsoon belts.',
    deepAnalysis: [
      '5,000 years is ~19% of Earth’s full 25,772-year precession circle! Constellations drift subtly, tropical/sidereal zodiac alignments separate by ~70° (a massive shift for classical astrology!), and insolation cycles gradually alter North African & South Asian monsoon intensity.',
      'This proves why astronomy gives rock-solid timing anchors across millennia — even when empires and languages vanish.',
    ],
    regions: ['Planet Earth', 'South Asia', 'Sahara'],
    targetWindow: '2026–7026 CE',
    factors: { science: 98, ml: 95, astronomy: 100, astrology: 84 },
    expBoostPct: 0,
    status: 'open',
    driver: 'Milankovitch orbital mechanics & axial precession.',
    sources: [{ label: 'NASA: Milankovitch Orbital Cycles', url: 'https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/' }],
  },
  {
    id: 'LAB-5000Y-ALIEN', horizon: '5000y', domain: 'Alien Life & Fermi',
    title: 'High odds of discovering microbial/extraterrestrial biosignatures; uncertain odds for active technological alien civilizations',
    detail: 'Deep-space interferometers survey thousands of worlds; absence of visible Kardashev-III megastructures keeps Fermi Paradox alive.',
    deepAnalysis: [
      'Honest probabilistic view: chemistry strongly favors simple microbial life arising across billions of habitable rocky worlds. Complex technological civilizations, however, may be either extremely rare (Great Filter behind us), short-lived (Great Filter ahead of us), or quiet/post-expansionist.',
    ],
    regions: ['Milky Way Local Arm'],
    targetWindow: '2500–7026 CE',
    factors: { science: 52, ml: 44, astronomy: 72, astrology: 58 },
    expBoostPct: 12,
    status: 'open',
    driver: 'Drake Equation bounds + JWST/future biosignature search power.',
  },
  {
    id: 'LAB-5000Y-VEDIC', horizon: '5000y', domain: 'Symbolic Cosmic Cycles',
    title: 'Traditional Jyotish / Yuga overlay: ~70° Ayanamsa drift & symbolic transition narratives (kept clearly separate from physics)',
    detail: 'Over 5,000 years, classical Vedic/Babylonian sky frameworks shift by nearly 2.3 full zodiac signs via precession.',
    deepAnalysis: [
      'Traditional cultures (including India’s Saptarishi, Kali/Dwapar/Treta/Satya Yuga interpretations) frame multi-thousand-year eras symbolically around collective consciousness, dharma, and renewal.',
      'We include this layer transparently as cultural/symbolic timing context — clearly separated from empirical astrophysics, ML, and thermodynamics.',
    ],
    regions: ['Global', 'India (Cultural Layer)'],
    targetWindow: '2026–7026 CE',
    factors: { science: 35, ml: 30, astronomy: 82, astrology: 90 },
    expBoostPct: 0,
    status: 'open',
    driver: 'Precession-adjusted Ayanamsa & traditional cosmological calendars.',
  },
];

export const EXOPLANET_TARGETS: ExoplanetTarget[] = [
  { name: 'Mars', distance: '0.000024 ly (55–400M km)', system: 'Solar System', chemTravel: '6–9 months', laserSail01c: 'Minutes–Hours', biosignatureChance500y: 42, habitationWindow: '2035–2150 (domes)', keyChallenge: 'Thin CO₂ air, radiation, low 0.38g gravity' },
  { name: 'Europa & Enceladus', distance: '0.00008–0.00015 ly', system: 'Jupiter / Saturn', chemTravel: '3–7 years', laserSail01c: 'Hours', biosignatureChance500y: 68, habitationWindow: 'Sub-ice probes (2040s+)', keyChallenge: 'Thick ice shell + extreme Jupiter radiation' },
  { name: 'Titan', distance: '0.00015 ly', system: 'Saturn System', chemTravel: '7 years', laserSail01c: 'Hours', biosignatureChance500y: 46, habitationWindow: '2150–2500 (outposts)', keyChallenge: '−179°C methane lakes, thick haze, low solar light' },
  { name: 'Proxima Centauri b', distance: '4.24 ly', system: 'Alpha Centauri', chemTravel: '~70,000 yrs', laserSail01c: '42 yrs (+4.2y signal)', biosignatureChance500y: 35, habitationWindow: '2150+ probes · 2600+ arks', keyChallenge: 'Red-dwarf super-flares & tidal locking' },
  { name: 'Tau Ceti e / f', distance: '11.9 ly', system: 'Tau Ceti (Sun-like)', chemTravel: '~190,000 yrs', laserSail01c: '119 yrs', biosignatureChance500y: 28, habitationWindow: '2500–3500 CE', keyChallenge: 'Heavy asteroid debris belt; multi-century trip' },
  { name: 'TRAPPIST-1e', distance: '40.7 ly', system: 'TRAPPIST-1 (7 planets)', chemTravel: '~650,000 yrs', laserSail01c: '407 yrs', biosignatureChance500y: 32, habitationWindow: '3000–5000 CE', keyChallenge: '40-year radio lag; stellar activity' },
  { name: 'Kepler-442b', distance: '1,206 ly', system: 'Lyra (K-dwarf)', chemTravel: 'Millions of yrs', laserSail01c: '~12,060 yrs', biosignatureChance500y: 24, habitationWindow: 'Beyond 5,000 yrs', keyChallenge: 'Distance exceeds 5,000y light-speed limit at 0.1c' },
];

export const EXPONENTIAL_CURVE_DATA: ExponentialPoint[] = [
  { era: '3000 BCE', linearIndex: 1, exponentialIndex: 1, kardashev: '0.18', note: 'Indus Valley cities, bronze, first writing' },
  { era: '500 BCE', linearIndex: 8, exponentialIndex: 3, kardashev: '0.24', note: 'Iron Age, classical science & math' },
  { era: '1440 CE', linearIndex: 20, exponentialIndex: 8, kardashev: '0.32', note: 'Printing press accelerates knowledge' },
  { era: '1760 CE', linearIndex: 35, exponentialIndex: 18, kardashev: '0.45', note: 'Industrial Revolution (steam/coal)' },
  { era: '1950 CE', linearIndex: 55, exponentialIndex: 42, kardashev: '0.62', note: 'Electricity, nuclear, rockets, computers' },
  { era: '2026 CE', linearIndex: 68, exponentialIndex: 75, kardashev: '0.73', note: 'AI, reusable rockets, global internet' },
  { era: '2126 CE', linearIndex: 78, exponentialIndex: 135, kardashev: '0.84', note: 'Type I approach, fusion/solar, Mars bases' },
  { era: '2526 CE', linearIndex: 105, exponentialIndex: 280, kardashev: '1.05', note: 'Type I+, Centauri probes, longevity' },
  { era: '3026 CE', linearIndex: 140, exponentialIndex: 520, kardashev: '1.30', note: 'Multi-star arks, terraforming start' },
  { era: '7026 CE', linearIndex: 240, exponentialIndex: 1000, kardashev: '1.90+', note: 'Dyson-swarm precursors, 50–250 ly reach' },
];

export const HISTORICAL_BACKTEST: BacktestEvent[] = [
  {
    id: 'BT-3000BCE', year: '3000 BCE', span: '5000y', domain: 'Civilization',
    event: 'Indus Valley, Egypt & Sumer Urbanization + Writing',
    wouldPredict: 'hit',
    modelNote: 'River-basin agriculture + surplus calories naturally triggered dense cities & accounting scripts.',
    missReason: 'None — thermodynamic surplus predicts urban scaling.',
    fixApplied: 'Always track energy & compute surplus as primary drivers of leaps.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Indus_Valley_Civilisation',
  },
  {
    id: 'BT-1440', year: '1440', span: '5000y', domain: 'Information',
    event: 'Gutenberg Printing Press (First Info Explosion)',
    wouldPredict: 'hit',
    modelNote: 'Cheap paper + metallurgy + literacy converged to trigger exponential knowledge spread.',
    missReason: 'Linear scholars underestimated how fast books reshaped empires & science.',
    fixApplied: 'Switch to exponential / S-curve projections whenever replication cost drops 10×.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Printing_press',
  },
  {
    id: 'BT-1760', year: '1760', span: '5000y', domain: 'Energy',
    event: 'Industrial Revolution (Steam & Fossil Energy)',
    wouldPredict: 'partial',
    modelNote: 'Coal mining + thermodynamics enabled huge energy break beyond muscle/wind power.',
    missReason: 'Linear GDP extrapolations failed to predict the vertical takeoff after 1800.',
    fixApplied: 'Track energy-density breakthroughs rather than straight-line past growth.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Industrial_Revolution',
  },
  {
    id: 'BT-1903', year: '1903', span: '5000y', domain: 'Aerospace',
    event: 'Wright Brothers Flight → Moon Landing in 66 Years',
    wouldPredict: 'partial',
    modelNote: 'Internal combustion + aerodynamics unlocked flight; experts still claimed "never to the Moon" in 1920.',
    missReason: 'Classic linear thinking underestimated compounding engineering iterations.',
    fixApplied: 'Compare 66-yr flight→Moon gap when judging 500y→5,000y space timelines.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Wright_brothers',
  },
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
    missReason: 'Feed Blind Spot — fixed immediately by expanding to 44 live feeds.',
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
  {
    id: 'PM-LINEAR-BIAS',
    event: 'Historical underestimation of tech leaps (printing press, flight→Moon, solar, AI)',
    assignedPct: 40,
    outcome: 'Partial',
    category: 'Timing Drift',
    whyItFailed: 'Linear extrapolations miss compounding S-curve cost collapses (Moore’s & Wright’s Laws).',
    upgradeApplied: 'Added Exponential/S-Curve vs Linear growth toggle & 5,000-year trajectory chart.',
  },
];
