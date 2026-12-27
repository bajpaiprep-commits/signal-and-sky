import type { KpPoint, LiveAiStory } from '../lib/liveSignals';

export interface AuditCall {
  id: string;
  call: string;
  chancePct: number;
  appStatus: string;
  realOutcome: string;
  verdict: 'hit' | 'miss' | 'blocked_actually_true';
  brier: number;
  sourceUrl: string;
  sourceLabel: string;
  note: string;
}

export const WORLD_FORECAST_AUDIT: AuditCall[] = [
  {
    id: 'H1',
    call: 'India beat Sri Lanka in the 3rd ODI (19 Dec 2026)',
    chancePct: 58,
    appStatus: 'Came true',
    realOutcome: 'India won by 9 wickets (SL 311/5, IND 314/1 in 47.2 ov); series 2-1.',
    verdict: 'hit',
    brier: 0.176,
    sourceUrl: 'https://sports.ndtv.com/cricket/ind-vs-sl-scorecard-live-cricket-score-sri-lanka-in-india-3-odi-series-2026-3rd-odi-insl12192026270280',
    sourceLabel: 'NDTV Sports',
    note: 'Exact scoreline verified against ICC and NDTV scorecards.',
  },
  {
    id: 'H2',
    call: 'Toss winner chooses to bowl first (3rd ODI)',
    chancePct: 68,
    appStatus: 'Came true',
    realOutcome: 'India won the toss and elected to field/bowl first.',
    verdict: 'hit',
    brier: 0.102,
    sourceUrl: 'https://sports.ndtv.com/cricket/ind-vs-sl-scorecard-live-cricket-score-sri-lanka-in-india-3-odi-series-2026-3rd-odi-insl12192026270280',
    sourceLabel: 'NDTV Sports',
    note: 'App noted toss winner wasn’t named; scorecard confirms India.',
  },
  {
    id: 'H3',
    call: 'Gulf tanker or ship attack reported (19–20 Dec window)',
    chancePct: 70,
    appStatus: 'Labeled MISS (unresolved)',
    realOutcome: 'YES — Tanker Anya hit at Ras Isa (19 Dec), LPG tanker MT Ruha Gas in Red Sea (19 Dec), and drone targeted tanker MT SHT2 off Iraq (20 Dec).',
    verdict: 'blocked_actually_true',
    brier: 0.09,
    sourceUrl: 'https://understandingwar.org/research/middle-east/iran-update-december-21-2026/',
    sourceLabel: 'ISW / ANI',
    note: 'App could not open UKMTO/Reuters and wrongly styled an unresolved call as "MISS".',
  },
  {
    id: 'H4',
    call: 'Bitcoin >= $45,000 at 00:00 UTC Sun 20 Dec open',
    chancePct: 60,
    appStatus: 'Labeled MISS (unresolved)',
    realOutcome: 'YES — BTC opened at $47,046.80 UTC on 20 Dec 2026 (low $45,711, high $47,361, close $46,406).',
    verdict: 'blocked_actually_true',
    brier: 0.16,
    sourceUrl: 'https://www.coinglass.com/currencies/BTC/historical-data/2026',
    sourceLabel: 'CoinGlass / Twelve Data',
    note: 'App failed due to HTTP 403 on Binance/CoinGecko from its runner.',
  },
  {
    id: 'J1',
    call: 'Starship Flight 16 lifts off in its 20 Dec window',
    chancePct: 35,
    appStatus: 'Still Open (stale)',
    realOutcome: 'NO — Scrubbed on 20 Dec (ground propellant leak). Launched next day, 21 Dec, catching Booster 23 & upper stage.',
    verdict: 'hit',
    brier: 0.123,
    sourceUrl: 'https://www.spacex.com/launches/starship-flight-16',
    sourceLabel: 'SpaceX',
    note: 'Low 35% call correctly leaned NO for the 20 Dec attempt.',
  },
  {
    id: 'J2',
    call: 'Nikkei 225 closes Mon 21 Dec between 59,300 and 61,700',
    chancePct: 74,
    appStatus: 'Still Open (stale)',
    realOutcome: 'YES — Closed at 61,438.76 on Mon 21 Dec 2026 (inside 80% band 58,900–62,100).',
    verdict: 'hit',
    brier: 0.068,
    sourceUrl: 'https://indexes.nikkei.co.jp/en/nkave/archives/data',
    sourceLabel: 'Nikkei Indexes',
    note: 'Clean hit inside both narrow and 80% ranges.',
  },
  {
    id: 'J3',
    call: 'Sensex closes Mon 21 Dec between 82,600 and 84,700',
    chancePct: 70,
    appStatus: 'Still Open (stale)',
    realOutcome: 'YES — Closed at 83,277.82 (-376.58 pts) on Mon 21 Dec 2026.',
    verdict: 'hit',
    brier: 0.09,
    sourceUrl: 'https://kcsecurities.com/news-detail/stock-market-today-21-dec-2026/',
    sourceLabel: 'KC Securities / BSE',
    note: 'Clean hit inside both ranges.',
  },
  {
    id: 'J4',
    call: 'New tanker/ship attack in Gulf, Hormuz or Iraqi waters (20–21 Dec)',
    chancePct: 70,
    appStatus: 'Still Open (stale)',
    realOutcome: 'YES — UKMTO reported 3 vessels struck in/near Strait of Hormuz on 21 Dec plus Iraq drone incident.',
    verdict: 'hit',
    brier: 0.09,
    sourceUrl: 'https://www.thehindu.com/news/international/three-vessels-struck-around-hormuz-strait-maritime-agency/article71841508.ece',
    sourceLabel: 'The Hindu / UKMTO',
    note: 'Hit — multiple verified strikes inside the window.',
  },
  {
    id: 'A1',
    call: 'OpenAI releases another new model by 31 Dec 2026',
    chancePct: 80,
    appStatus: 'Still Open (stale)',
    realOutcome: 'YES — OpenAI announced GPT-Ada (invitation-only Voyager preview) on 21 Dec 2026.',
    verdict: 'hit',
    brier: 0.04,
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
    sourceLabel: 'QCode AI Calendar',
    note: 'Resolved early, 10 days before the 31 Dec deadline.',
  },
  {
    id: 'A2',
    call: 'India IT ministry publishes an AI consultation paper by 31 Dec 2026',
    chancePct: 25,
    appStatus: 'Still Open (stale)',
    realOutcome: 'YES (Surprise Hit) — MeitY released its 20-page draft Regulatory Framework for AI on 24 Dec 2026 (comments due 31 Jan 2027).',
    verdict: 'miss',
    brier: 0.563,
    sourceUrl: 'https://innovateindia.mygov.in/ai-consultation/',
    sourceLabel: 'MyGov / MeitY',
    note: 'Underestimated at 25% — biggest Brier penalty in the set.',
  },
];

export const WF_DAILY_HISTORY = [
  { date: '12 Dec', right: 7, wrong: 2, runningPct: 78, brier: 0.193 },
  { date: '13 Dec', right: 5, wrong: 2, runningPct: 75, brier: 0.169 },
  { date: '14 Dec', right: 10, wrong: 2, runningPct: 79, brier: 0.163 },
  { date: '15 Dec', right: 8, wrong: 8, runningPct: 69, brier: 0.185 },
  { date: '16 Dec', right: 8, wrong: 2, runningPct: 71, brier: 0.178 },
  { date: '17 Dec', right: 8, wrong: 2, runningPct: 72, brier: 0.18 },
  { date: '18 Dec', right: 6, wrong: 4, runningPct: 71, brier: 0.185 },
  { date: '19 Dec', right: 5, wrong: 0, runningPct: 72.5, brier: 0.179 },
  { date: '20 Dec', right: 2, wrong: 0, runningPct: 73.2, brier: 0.178 },
];

export const WF_CALIBRATION = [
  { band: '50s (n=25)', predicted: 55, actual: 48 },
  { band: '60s (n=19)', predicted: 65, actual: 74 },
  { band: '70s (n=15)', predicted: 75, actual: 100 },
  { band: '80%+ (n=23)', predicted: 85, actual: 83 },
];

export interface AiRelease {
  date: string;
  vendor: string;
  model: string;
  category: 'Frontier' | 'Efficient' | 'Open Weights' | 'Multimodal' | 'Policy' | 'Pricing';
  summary: string;
  builderTakeaway: string;
  sourceUrl: string;
}

export const DEC_2026_AI_RELEASES: AiRelease[] = [
  {
    date: '2026-12-24',
    vendor: 'MeitY (India)',
    model: 'AI Regulatory Framework Consultation Paper',
    category: 'Policy',
    summary: '20-page draft paper with 26 public consultation questions covering graded risk duties, AI agents, and an IndiaAI Safety Institute. Comments open until 31 Jan 2027.',
    builderTakeaway: 'Opportunity to ship compliance checklists & audit trails for startups wrapping foundation models.',
    sourceUrl: 'https://innovateindia.mygov.in/ai-consultation/',
  },
  {
    date: '2026-12-21',
    vendor: 'Anthropic',
    model: 'Claude Opus 5.6 & Sonnet 5.6',
    category: 'Frontier',
    summary: 'New flagship Opus 5.6 and balanced Sonnet 5.6 shipped globally; Sonnet 4.6 retired from Claude Code model selector on Pro/Max/Ultra.',
    builderTakeaway: 'Re-benchmark agent loops — faster Sonnet 5.6 widens margins for vertical B2B copilots.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    date: '2026-12-21',
    vendor: 'OpenAI',
    model: 'GPT-Ada (Voyager preview)',
    category: 'Frontier',
    summary: 'Invitation-only Voyager preview announced following GPT-6.3 Astra (11 Dec). Signals rapid specialized model branching.',
    builderTakeaway: 'Avoid hard-coding single model IDs; build dynamic routing layers across providers.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    date: '2026-12-18',
    vendor: 'Google',
    model: 'Gemini Helium (GA)',
    category: 'Frontier',
    summary: 'Generally available following retirement of gemini-4-argon from AI Studio (15 Dec). Existing argon calls auto-route to carbon.',
    builderTakeaway: 'Audit stale model slugs in production apps before billing shifts bite silently.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    date: '2026-12-17',
    vendor: 'Mistral',
    model: 'Mistral 5 Nano & Flash',
    category: 'Efficient',
    summary: 'Compact, fine-tunable models tuned for autonomous agents, multimodal pipelines, and low-latency edge deployment.',
    builderTakeaway: 'Ideal for cheap classification/extraction stages before escalating to frontier reasoning models.',
    sourceUrl: 'https://mistral.ai/news/mistral-5/',
  },
  {
    date: '2026-12-11',
    vendor: 'OpenAI',
    model: 'GPT-6.3 Astra',
    category: 'Frontier',
    summary: 'Shipped as gpt-6.3-astra with upgraded reasoning and coding benchmarks.',
    builderTakeaway: 'Strong candidate for complex code synthesis and multi-step planning agents.',
    sourceUrl: 'https://abilix.in/latest-ai-news-december-2026/',
  },
  {
    date: '2026-12-08',
    vendor: 'Google',
    model: 'Nano Banana 3',
    category: 'Multimodal',
    summary: 'Fast image/visual generation upgrade focused on crisp asset iteration.',
    builderTakeaway: 'Enables instant marketing creatives, product mockups, and diagram pipelines inside SaaS tools.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    date: '2026-12-04',
    vendor: 'MiniMax / Alibaba',
    model: 'MiniMax M4 & Qwen4-35B-A3B',
    category: 'Open Weights',
    summary: 'Strong open-weight MoE and general models widening self-hosting viability for privacy-sensitive deployments.',
    builderTakeaway: 'Pair open weights with DPDP/local-data compliance pitches for Indian SMEs and clinics.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    date: '2026-12-31',
    vendor: 'GitHub Copilot Fusion',
    model: '30% Model-Cost Discount Ends',
    category: 'Pricing',
    summary: 'Standard full billing starts 1 Jan 2027 after the 30% discount window expires on 31 Dec.',
    builderTakeaway: 'High-demand window for token-budget trackers, smart model routers, and prompt-caching utilities.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
];

export interface ProductIdea {
  id: string;
  title: string;
  category: 'AI Agents' | 'Compliance' | 'Cyber Safety' | 'DevTools' | 'Consumer';
  effort: 'Weekend' | '1–2 Weeks' | 'Month';
  signalStrength: number; // 0-100
  trigger: string;
  targetUser: string;
  mvpScope: string;
  validationTest: string;
  monetization: string;
}

export const DIGITAL_PRODUCT_IDEAS: ProductIdea[] = [
  {
    id: 'sim-guard',
    title: 'SIM-Binding & Linked-Device Watchdog',
    category: 'Cyber Safety',
    effort: 'Weekend',
    signalStrength: 94,
    trigger: 'India DoT WhatsApp/Telegram SIM-binding rule effective 1 Jan 2027.',
    targetUser: 'Local merchants, WhatsApp-first clinics, D2C support teams.',
    mvpScope: 'One-page interactive audit + WhatsApp reminder bot checking active SIM health, 2FA, and monthly linked-device pruning.',
    validationTest: 'Share free 10-point PDF/web checklist with 15 small business owners; count how many request team setup.',
    monetization: '₹299/mo per business account or bundled into existing WhatsApp AI agent onboarding.',
  },
  {
    id: 'upi-reconcile',
    title: 'Sub-₹500 UPI Alert Reconciler',
    category: 'Consumer',
    effort: '1–2 Weeks',
    signalStrength: 91,
    trigger: 'SBI, HDFC, ICICI, Kotak, Axis end mandatory SMS alerts ≤₹500 on 1 Jan 2027.',
    targetUser: 'Frequent UPI users, families, small retail shops handling micro-payments.',
    mvpScope: 'Email-alert parser + weekly PDF/WhatsApp digest flagging duplicate debits, unknown merchants, and RBI 5-day fraud-report countdowns.',
    validationTest: 'Post a 5-minute weekly statement template in 3 WhatsApp communities and track opt-in replies.',
    monetization: 'Freemium consumer app (₹99/mo family plan) or SME daily reconciliation pack.',
  },
  {
    id: 'meity-kit',
    title: 'MeitY AI Agent Readiness Kit',
    category: 'Compliance',
    effort: 'Weekend',
    signalStrength: 89,
    trigger: 'MeitY published its 26-question AI regulatory consultation draft (24 Dec 2026; comments due 31 Jan 2027).',
    targetUser: 'Indian AI startups, vertical SaaS wrappers, enterprise legal/ops teams.',
    mvpScope: 'Interactive questionnaire mapping an AI product’s role across the value chain (deployer vs fine-tuner vs agent operator) + exportable MyGov comment draft.',
    validationTest: 'Send free self-assessment link to 20 Indian AI founders on LinkedIn/X before 10 Jan.',
    monetization: 'Lead magnet for paid AI governance audits / B2B compliance SaaS (₹4,999+ report).',
  },
  {
    id: 'cost-router',
    title: 'AI Model Cost-Router & Fallback Monitor',
    category: 'DevTools',
    effort: '1–2 Weeks',
    signalStrength: 92,
    trigger: '44+ model releases in Dec 2026 + Copilot Fusion 30% discount ending 31 Dec + silent Argon→Carbon auto-routing.',
    targetUser: 'Indie devs, AI agencies, engineering leads managing LLM bills.',
    mvpScope: 'Proxy dashboard tracking per-feature token spend, deprecated model ID alerts, and auto-fallback from Opus/GPT-6.3 to Mistral 5 Nano/Flash.',
    validationTest: 'Open-source a lightweight CLI cost auditor and track GitHub stars + waitlist signups.',
    monetization: '$19–$49/mo Pro cloud alerts and automated policy routing.',
  },
  {
    id: 'invoice-callback',
    title: 'Invoice Bank-Change Call-Back Shield',
    category: 'Cyber Safety',
    effort: '1–2 Weeks',
    signalStrength: 86,
    trigger: 'CERT-In warning on AI-accelerated payment-record & invoice tampering.',
    targetUser: 'SME accounts-payable teams, procurement managers, construction contractors.',
    mvpScope: 'Upload PDF invoice → diff bank account/IFSC/UPI against verified vendor ledger → lock approval until maker-checker + phone callback logged.',
    validationTest: 'Pitch 5 suppliers/contractors using your existing invoice copilot audience.',
    monetization: 'Add-on module at ₹1,499/mo per company.',
  },
  {
    id: 'trai-outage',
    title: 'TRAI 24h Outage Compensation Logger',
    category: 'Consumer',
    effort: 'Weekend',
    signalStrength: 78,
    trigger: 'TRAI outage compensation rule starting 1 Jan 2027 (Jio, Airtel, Vi, BSNL).',
    targetUser: 'Remote workers, gig sellers, cyber-cafes, multi-branch shops.',
    mvpScope: 'Tiny PWA heartbeat ping logger that records timestamped downtime proof + generates ready-to-send rebate claim email.',
    validationTest: 'Ask 10 remote devs/shopkeepers whether they’d install a free outage-proof widget.',
    monetization: 'Free viral consumer tool → upsell dual-SIM failover monitoring for small offices.',
  },
  {
    id: 'mcp-starter',
    title: 'Multi-Agent MCP / A2A Starter Blueprint',
    category: 'AI Agents',
    effort: '1–2 Weeks',
    signalStrength: 88,
    trigger: 'Explosive shift toward collaborative multi-agent protocols (Google ADK, A2A, MCP — featured at Dec 29 SkillUp Jams).',
    targetUser: 'Students, solo builders, agency teams shipping vertical workflows.',
    mvpScope: 'Opinionated repo boilerplate connecting 3 specialist agents (Researcher + Drafter + Verifier) with deterministic JSON scoring and audit logs.',
    validationTest: 'Publish a free Dec 29 live demo & GitHub template; capture emails for advanced recipes.',
    monetization: '$39 one-time pro kit or hosted workflow templates.',
  },
];

export interface DeadlineItem {
  id: string;
  title: string;
  dateIso: string;
  category: 'Tax' | 'Digital Rules' | 'AI Pricing' | 'Policy' | 'Astronomy' | 'Festival';
  action: string;
  sourceUrl: string;
}

export const UPCOMING_DEADLINES: DeadlineItem[] = [
  {
    id: 'dl-itr',
    title: 'Belated / revised ITR filing for AY 2026-27 (India)',
    dateIso: '2026-12-31',
    category: 'Tax',
    action: 'Reconcile AIS & Form 26AS before the portal rush.',
    sourceUrl: 'https://www.ibtimes.co.in/5-major-changes-january-1-2027-bank-sms-alerts-sim-binding-new-itr-fees-more-909298',
  },
  {
    id: 'dl-fusion',
    title: 'Copilot Fusion 30% model-cost discount ends',
    dateIso: '2026-12-31',
    category: 'AI Pricing',
    action: 'Audit model spend and move routine tasks to smaller/flash models.',
    sourceUrl: 'https://qcode.cc/en/ai-model-releases-december-2026',
  },
  {
    id: 'dl-jan1-rules',
    title: 'WhatsApp SIM binding, ≤₹500 SMS rule & TRAI outage rebates start',
    dateIso: '2027-01-01',
    category: 'Digital Rules',
    action: 'Keep main SIM active, enable push/email bank alerts & 2FA, remove stray linked devices.',
    sourceUrl: 'https://m.economictimes.com/news/new-updates/new-rules-from-january-1-2027-whatsapp-sim-binding-bank-sms-alert-changes-used-vehicle-transfer-rules-trai-compensation-and-aadhaar-security-check-full-list-of-changes/articleshow/136950330.cms',
  },
  {
    id: 'dl-kalashtami',
    title: 'Masik Kalashtami Vrat & Third Quarter Moon',
    dateIso: '2026-12-30',
    category: 'Festival',
    action: 'Good window for pruning unfinished tasks and closing year-end loose ends.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    id: 'dl-quadrantids',
    title: 'Quadrantid meteor shower peak (morning sky)',
    dateIso: '2027-01-04',
    category: 'Astronomy',
    action: 'Best pre-dawn dark-sky viewing window before the Jan 7 New Moon.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    id: 'dl-meity',
    title: 'MeitY AI Regulatory Framework public comments close',
    dateIso: '2027-01-31',
    category: 'Policy',
    action: 'Submit founder/builder perspective on the 26 consultation questions.',
    sourceUrl: 'https://innovateindia.mygov.in/ai-consultation/',
  },
];

export interface SkyEvent {
  dateIso: string;
  label: string;
  title: string;
  detail: string;
  sourceUrl: string;
}

export const SKY_EVENTS_DEC_JAN: SkyEvent[] = [
  {
    dateIso: '2026-12-27',
    label: '27 Dec',
    title: 'Moon near Jupiter, Mars & Regulus',
    detail: 'Waning gibbous Moon rises hours after sunset in the east alongside bright Jupiter and reddish Mars.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    dateIso: '2026-12-28',
    label: '28 Dec',
    title: 'Moon passes Beehive Cluster (M44)',
    detail: 'Pre-dawn/late-night alignment in Cancer; binoculars reveal the Beehive star cluster near the waning gibbous Moon.',
    sourceUrl: 'https://eclipse.gsfc.nasa.gov/SKYCAL/SKYCAL.html?cal=2026',
  },
  {
    dateIso: '2026-12-29',
    label: '29 Dec',
    title: 'Moon near Regulus (heart of Leo)',
    detail: 'Bright waning gibbous Moon drifts close to Leo’s alpha star Regulus around 12:00 UTC.',
    sourceUrl: 'https://eclipse.gsfc.nasa.gov/SKYCAL/SKYCAL.html?cal=2026',
  },
  {
    dateIso: '2026-12-30',
    label: '30 Dec',
    title: 'Third Quarter Moon',
    detail: 'Half-lit waning Moon marks transition into darker pre-New-Moon skies for stargazing.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    dateIso: '2026-12-31',
    label: '31 Dec – 1 Jan',
    title: 'Moon, brilliant Venus & Spica',
    detail: 'Thick waning crescent pairs with dazzling morning Venus and bright star Spica.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    dateIso: '2027-01-04',
    label: '4 Jan',
    title: 'Quadrantid meteor shower peak',
    detail: 'Sharp, brief annual meteor peak in dark pre-dawn hours with minimal moonlight interference.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
  {
    dateIso: '2027-01-07',
    label: '7 Jan',
    title: 'New Moon',
    detail: 'Darkest skies of early January — ideal for deep-sky observation and fresh cycle resets.',
    sourceUrl: 'https://earthsky.org/astronomy-essentials/visible-planets-tonight-mars-jupiter-venus-saturn-mercury/',
  },
];

// Fallback NOAA SWPC 3-day outlook verified 27 Dec 2026 (Kp max expected 3.67, quiet / no storms)
export const FALLBACK_KP_DATA: KpPoint[] = [
  { timeTag: '2026-12-27 18:00', label: '12-27 · 18Z', kp: 2.0, status: 'observed' },
  { timeTag: '2026-12-27 21:00', label: '12-27 · 21Z', kp: 2.33, status: 'estimated' },
  { timeTag: '2026-12-28 00:00', label: '12-28 · 00Z', kp: 2.67, status: 'predicted' },
  { timeTag: '2026-12-28 06:00', label: '12-28 · 06Z', kp: 3.0, status: 'predicted' },
  { timeTag: '2026-12-28 12:00', label: '12-28 · 12Z', kp: 3.33, status: 'predicted' },
  { timeTag: '2026-12-28 18:00', label: '12-28 · 18Z', kp: 3.67, status: 'predicted' },
  { timeTag: '2026-12-29 00:00', label: '12-29 · 00Z', kp: 3.33, status: 'predicted' },
  { timeTag: '2026-12-29 06:00', label: '12-29 · 06Z', kp: 3.0, status: 'predicted' },
  { timeTag: '2026-12-29 12:00', label: '12-29 · 12Z', kp: 2.67, status: 'predicted' },
  { timeTag: '2026-12-29 18:00', label: '12-29 · 18Z', kp: 2.33, status: 'predicted' },
];

export const FALLBACK_AI_STORIES: LiveAiStory[] = [
  {
    id: 'fb-1',
    title: 'Anthropic ships Claude Opus 5.6 and Sonnet 5.6; retires Sonnet 4.6 from Claude Code',
    url: 'https://qcode.cc/en/ai-model-releases-december-2026',
    points: 412,
    comments: 186,
    createdAt: '2026-12-21T16:00:00Z',
    author: 'verified-snapshot',
  },
  {
    id: 'fb-2',
    title: 'India MeitY opens 26-question AI regulatory consultation covering AI agents',
    url: 'https://innovateindia.mygov.in/ai-consultation/',
    points: 289,
    comments: 114,
    createdAt: '2026-12-24T10:00:00Z',
    author: 'verified-snapshot',
  },
  {
    id: 'fb-3',
    title: 'Mistral 5 Nano and Flash released for autonomous agents and edge pipelines',
    url: 'https://mistral.ai/news/mistral-5/',
    points: 356,
    comments: 92,
    createdAt: '2026-12-17T14:00:00Z',
    author: 'verified-snapshot',
  },
  {
    id: 'fb-4',
    title: 'SpaceX catches both Booster 23 and Starship upper stage on Flight 16',
    url: 'https://www.spacex.com/launches/starship-flight-16',
    points: 640,
    comments: 301,
    createdAt: '2026-12-22T02:00:00Z',
    author: 'verified-snapshot',
  },
];

export interface RegisteredForecast {
  id: string;
  domain: 'AI & Models' | 'Digital Ecosystem' | 'Space & Astronomy' | 'Astrology / Timing' | 'Markets (Optional)';
  prediction: string;
  chancePct: number;
  resolvesOn: string;
  basis: string;
  criteria: string;
}

export const OPEN_PREDICTIONS_DEC29_31: RegisteredForecast[] = [
  {
    id: 'S1',
    domain: 'Space & Astronomy',
    prediction: 'Geomagnetic activity stays below G1 Minor Storm (Kp < 5.0) across Dec 28–29 UTC.',
    chancePct: 88,
    resolvesOn: '2026-12-29',
    basis: 'NOAA SWPC 3-day outlook forecasts max Kp 3.67 with no active coronal hole transients.',
    criteria: 'Verified via NOAA SWPC observed Kp archive for 28–29 Dec 2026.',
  },
  {
    id: 'D1',
    domain: 'Digital Ecosystem',
    prediction: 'Major Indian banks & telcos publish final Jan 1 SIM-binding / SMS-alert customer FAQs before midnight 31 Dec.',
    chancePct: 82,
    resolvesOn: '2026-12-31',
    basis: 'Compliance cutover date is 1 Jan 2027; ET, TOI, Digit, and ETV Bharat already flagged notices.',
    criteria: 'At least 2 Tier-1 bank/telecom public notices or press updates dated 28–31 Dec.',
  },
  {
    id: 'AI1',
    domain: 'AI & Models',
    prediction: 'SkillUp Jams Multi-Agent session (ADK, A2A, MCP) runs on 29 Dec 2026 at 12:00 IST as scheduled.',
    chancePct: 85,
    resolvesOn: '2026-12-29',
    basis: 'Event page live and actively promoted on 27 Dec.',
    criteria: 'Session proceeds without cancellation announcement.',
  },
  {
    id: 'AI2',
    domain: 'AI & Models',
    prediction: 'No unannounced Tier-1 frontier model (GPT-6.3 Sol or Gemini 4 Krypton) ships during the holiday window 28–31 Dec.',
    chancePct: 78,
    resolvesOn: '2026-12-31',
    basis: 'OpenAI, Anthropic, Google & Mistral already shipped major December releases (11–21 Dec).',
    criteria: 'No GA/API launch announcement from OpenAI/Google for those two specific codenames by 31 Dec UTC.',
  },
  {
    id: 'AS1',
    domain: 'Space & Astronomy',
    prediction: 'Clear visibility window for Moon near Regulus (29 Dec) followed by Third Quarter Moon (30 Dec).',
    chancePct: 99,
    resolvesOn: '2026-12-30',
    basis: 'Deterministic orbital mechanics (NASA SKYCAL & astronomy-engine ephemeris).',
    criteria: 'Local cloud cover excluded; astronomical angular proximity confirmed.',
  },
  {
    id: 'PL1',
    domain: 'Astrology / Timing',
    prediction: 'Year-end compliance & boundary-setting headlines peak around the 29 Dec Sun–Saturn 90° square (symbolic correlation tracker).',
    chancePct: 60,
    resolvesOn: '2026-12-30',
    basis: 'Tracked purely as an experimental cultural-calendar hypothesis alongside ITR/Jan-1 rule deadlines.',
    criteria: 'Subjective review logged honestly — kept separate from hard scientific calls.',
  },
  {
    id: 'M1',
    domain: 'Markets (Optional)',
    prediction: 'Nikkei 225 holds between 58,800 and 61,800 into its final 2026 trading close.',
    chancePct: 72,
    resolvesOn: '2026-12-30',
    basis: '25 Dec close was 60,245.04 after four mild down sessions.',
    criteria: 'Official Nikkei Indexes closing value.',
  },
];

export interface ZodiacGuidance {
  sign: string;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  themeDec29: string;
  bestWindow: string;
  caution: string;
  builderAction: string;
}

export const ZODIAC_GUIDANCE_DEC29: ZodiacGuidance[] = [
  { sign: 'Aries', symbol: '♈', element: 'Fire', themeDec29: 'Creative output & decisive sprint', bestWindow: 'Abhijit Muhurta (midday)', caution: 'Avoid impulsive scope changes during Rahu Kaal.', builderAction: 'Ship one visible UI polish rather than starting a brand-new repo.' },
  { sign: 'Taurus', symbol: '♉', element: 'Earth', themeDec29: 'Steady execution & financial housekeeping', bestWindow: 'Late morning', caution: 'Keep private plans off casual chats; protect boundaries.', builderAction: 'Audit subscriptions, API keys, and year-end billing before 31 Dec.' },
  { sign: 'Gemini', symbol: '♊', element: 'Air', themeDec29: 'Networking, reviving old contacts & sharp comms', bestWindow: 'Mid-morning to noon', caution: 'Don’t scatter focus across five open tabs.', builderAction: 'Send 3 concise follow-ups to warm pilot leads or collaborators.' },
  { sign: 'Cancer', symbol: '♋', element: 'Water', themeDec29: 'Consolidation, home base & clean backups', bestWindow: 'Morning hours', caution: 'Resist overthinking small friction points.', builderAction: 'Back up key data, verify WhatsApp SIM + 2FA, review bank alerts.' },
  { sign: 'Leo', symbol: '♌', element: 'Fire', themeDec29: 'Moon transiting Simha / Leo spotlight', bestWindow: 'Midday visibility window', caution: 'Watch impatience under the Sun–Saturn 90° tension.', builderAction: 'Publish a short demo video or build-in-public changelog.' },
  { sign: 'Virgo', symbol: '♍', element: 'Earth', themeDec29: 'Clear thinking, debugging & crisp docs', bestWindow: 'Late morning', caution: 'Skip perfectionist loops on tiny edge cases.', builderAction: 'Write tests, fix one gnarly bug, and reconcile AIS/tax docs.' },
  { sign: 'Libra', symbol: '♎', element: 'Air', themeDec29: 'Practical partnerships & new openings', bestWindow: 'Early afternoon (pre-Rahu Kaal)', caution: 'Confirm terms in writing before promising delivery dates.', builderAction: 'Draft a crisp 1-page pilot offer or pricing table.' },
  { sign: 'Scorpio', symbol: '♏', element: 'Water', themeDec29: 'Deep mental focus & pattern recognition', bestWindow: 'Quiet morning block', caution: 'Avoid sharp debates on stalled threads.', builderAction: 'Architect your January product roadmap or cost-router specs.' },
  { sign: 'Sagittarius', symbol: '♐', element: 'Fire', themeDec29: 'Sun in Dhanu (sidereal); big-picture recalibration', bestWindow: 'Midday', caution: 'Balance ambition with concrete deadlines.', builderAction: 'Cut 2 low-ROI ideas and commit to 1 flagship January build.' },
  { sign: 'Capricorn', symbol: '♑', element: 'Earth', themeDec29: 'Structured progress (Mercury semi-sextile Pluto carryover)', bestWindow: 'Late morning', caution: 'Don’t carry every obligation alone.', builderAction: 'Submit or draft your MeitY AI consultation feedback & ITR review.' },
  { sign: 'Aquarius', symbol: '♒', element: 'Air', themeDec29: 'Breakthrough clarity on systems & automation', bestWindow: 'Morning to noon', caution: 'Stay grounded in user pain, not pure architecture.', builderAction: 'Prototype an MCP/multi-agent helper or cron automation.' },
  { sign: 'Pisces', symbol: '♓', element: 'Water', themeDec29: 'Reflective reset ahead of the 3rd Quarter Moon', bestWindow: 'Evening review', caution: 'Guard energy from noisy newsfeeds.', builderAction: 'Journal Q1 creative themes and prune stale digital clutter.' },
];

export const VERIFIED_PANCHANG_OVERLAY: Record<string, {
  tithiNote: string;
  nakshatraNote: string;
  rahuKaalDelhi: string;
  abhijitDelhi: string;
  specialNote: string;
}> = {
  '2026-12-28': {
    tithiNote: 'Krishna Panchami till 14:58 IST, then Krishna Shashthi',
    nakshatraNote: 'Magha till 16:33 IST, then Purva Phalguni · Yoga: Priti → Ayushman',
    rahuKaalDelhi: '08:30 AM – 09:47 AM IST',
    abhijitDelhi: '12:01 PM – 12:43 PM IST',
    specialNote: 'Amanta Margashirsha / Purnimanta Pausha. Moon in Simha (Leo). Calm start, good for learning & completing patterns.',
  },
  '2026-12-29': {
    tithiNote: 'Krishna Shashthi till ~13:25 IST, then Krishna Saptami',
    nakshatraNote: 'Purva Phalguni till ~15:43 IST · Bhadra noted till 01:24 PM',
    rahuKaalDelhi: '02:58 PM – 04:24 PM IST',
    abhijitDelhi: '11:56 AM – 12:39 PM IST',
    specialNote: 'Mangalvaar (Tuesday). Drik Panchang highlights Surya–Shani 90° aspect (3 days) — favor discipline, audits & pruning.',
  },
};

export const COMPACT_MARKETS_SNAPSHOT = [
  { label: 'Nikkei 225', value: '60,245.04', change: '-0.61% (25 Dec)', note: 'Down 4 sessions; 21 Dec closed 61,438.76.' },
  { label: 'BSE Sensex', value: '82,179', change: '-786 pts (24 Dec)', note: '21 Dec closed 83,277.82; Nifty 25,280.' },
  { label: 'Bitcoin (USD)', value: '~$49,206', change: 'As of 26 Dec', note: '20 Dec open was $47,046.80 UTC.' },
];

export const DAILY_BRIEF_BY_DATE: Record<string, {
  headline: string;
  lead: string;
  highlights: Array<{ domain: string; tone: 'gold' | 'teal' | 'blue' | 'coral'; title: string; summary: string; action: string }>;
}> = {
  '2026-12-28': {
    headline: 'Quiet space weather, Magha→Purva Phalguni shift & final 4-day sprint to Jan 1 digital rules',
    lead: 'Today (Mon 28 Dec) combines calm geomagnetic skies (Kp ≤ 3.7), an early Mercury–Pluto semi-sextile supporting sharp analysis, and urgent year-end preparation for India’s Jan 1 banking/WhatsApp changes.',
    highlights: [
      { domain: 'AI & Builders', tone: 'blue', title: 'Re-route stale model slugs before year-end', summary: 'December shipped 44+ model updates (Opus/Sonnet 5.6, Gemini Helium, Mistral 5, GPT-6.3 Astra, GPT-Ada). Copilot Fusion’s 30% discount ends 31 Dec.', action: 'Swap heavy tasks to Flash/Nano tiers today and prep a cost audit.' },
      { domain: 'Digital Ecosystem', tone: 'teal', title: '72–96 hour window on Jan 1 rule readiness', summary: 'WhatsApp/Telegram SIM binding, optional ≤₹500 bank SMS alerts, and TRAI 24h outage rebates kick in on 1 Jan 2027.', action: 'Check linked devices, enable push/email debit alerts, reconcile AIS/ITR.' },
      { domain: 'Astronomy', tone: 'gold', title: 'Waning gibbous Moon nears Beehive Cluster (M44)', summary: 'Late-night/pre-dawn eastern sky pairs the Moon with Mars, Jupiter, and M44. NOAA expects quiet solar wind (no G1 storm).', action: 'Great night for binocular viewing away from glare; zero GPS/RF disruption expected.' },
      { domain: 'Astrology', tone: 'coral', title: 'Mercury semi-sextile Pluto · Krishna Panchami → Shashthi', summary: 'Favors quiet pattern-breaking, auditing assumptions, and closing unfinished drafts rather than impulsive launches.', action: 'Use Abhijit Muhurta (12:01–12:43 IST) for key decisions; skip Rahu Kaal (08:30–09:47).' },
    ],
  },
  '2026-12-29': {
    headline: 'Day-after forecast (Tue 29 Dec): Sun–Saturn tension rewards discipline, multi-agent builds & year-end pruning',
    lead: 'Tuesday brings Purva Phalguni nakshatra, a Moon–Regulus celestial pairing, quiet solar conditions, the SkillUp Jams multi-agent live session (12:00 IST), and a sharp Surya–Shani 90° focus window ideal for cutting clutter and hardening systems.',
    highlights: [
      { domain: 'AI & Builders', tone: 'blue', title: 'Multi-agent protocols take center stage', summary: 'SkillUp Jams (29 Dec, 12:00 IST) highlights Google ADK, A2A, and MCP. Expect builder chatter to shift from single prompts to multi-agent orchestration.', action: 'Prototype a 3-role agent loop (Researcher → Drafter → Verifier) with deterministic checks.' },
      { domain: 'Digital Product Idea', tone: 'teal', title: 'High-urgency micro-SaaS sprint window', summary: 'Two days left before India’s ITR deadline & Copilot Fusion pricing cliff, three days before Jan 1 telecom/UPI rule changes.', action: 'Publish a free checklist MVP (SIM Watchdog or MeitY AI Readiness) to capture warm year-end leads.' },
      { domain: 'Astronomy', tone: 'gold', title: 'Moon meets Regulus · Pre-Third-Quarter transition', summary: 'Waning gibbous Moon approaches Leo’s brightest star Regulus around 12:00 UTC ahead of the 30 Dec Third Quarter Moon. Geomagnetic Kp stays below 3.5.', action: 'Evening eastern horizon watch; ideal dark-sky prep ahead of the 4 Jan Quadrantids.' },
      { domain: 'Astrology & Panchang', tone: 'coral', title: 'Krishna Shashthi · Purva Phalguni · Surya–Shani 90°', summary: 'Traditional Vedic reading highlights Mangalvaar energy paired with a 3-day Sun–Saturn square: friction surfaces weak systems so you can reinforce them.', action: 'Do structured audits & launches inside Abhijit (11:56–12:39 IST); avoid new starts during Rahu Kaal (14:58–16:24 IST) & morning Bhadra (till 13:24).' },
    ],
  },
};
