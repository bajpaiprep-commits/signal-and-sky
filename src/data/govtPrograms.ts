export type GovtSector =
  | 'railways'
  | 'defence'
  | 'up_lucknow'
  | 'ai_cyber'
  | 'space_science'
  | 'bounty';

export interface GovtProgram {
  id: string;
  sector: GovtSector;
  ministry: string;
  title: string;
  payout: string;
  equityTerms: string;
  status: 'URGENT' | 'OPEN / ROLLING' | 'JUST LAUNCHED' | 'RECURRING';
  deadline: string;
  individualEligible: boolean;
  lucknowAngle?: string;
  whatTheyPayFor: string;
  portalUrl: string;
  sourceUrl: string;
  steps: string[];
}

export interface GovtPrediction {
  id: string;
  sector: GovtSector;
  title: string;
  chancePct: number;
  window: string;
  driver: string;
  action: string;
}

export const GOVT_PROGRAMS: GovtProgram[] = [
  {
    id: 'GOV-IDEX-OPEN',
    sector: 'defence',
    ministry: 'Ministry of Defence (iDEX / DIO)',
    title: 'iDEX Open Challenge (Army, Navy, Air Force & Coast Guard)',
    payout: 'Up to ₹1.5 Crore grant',
    equityTerms: '0% equity (grant-in-aid; 50% matching budget)',
    status: 'URGENT',
    deadline: '31 Dec 2026 (rolls quarterly)',
    individualEligible: true,
    lucknowAngle: 'UP Defence Industrial Corridor has a major Lucknow node (BrahMos / Aero / Electronics).',
    whatTheyPayFor: 'Solve defence pain points — drones, sensors, ruggedized maintenance, AI surveillance, field logistics, cyber & comms — even WITHOUT a registered company yet.',
    portalUrl: 'https://idex.gov.in/',
    sourceUrl: 'https://www.startupgrantsindia.com/idex-open-challenge',
    steps: [
      'Register as an individual innovator, startup, or MSME on idex.gov.in.',
      'Prepare 4 short PDFs: Problem Statement, Technical Solution, Benefits, Applicant Details/Resume.',
      'No TRL minimum required — clear engineering proof & feasibility wins.',
    ],
  },
  {
    id: 'GOV-RAIL-STARTUPS',
    sector: 'railways',
    ministry: 'Ministry of Railways (incl. RDSO Lucknow)',
    title: 'Startups for Railways (Indian Railways Innovation Policy)',
    payout: '₹10 Lakh – ₹1.5 Crore grant',
    equityTerms: '50% capital grant · Innovator keeps 100% IPR!',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling / Open Year-Round',
    individualEligible: true,
    lucknowAngle: 'RDSO (Research Designs & Standards Organisation) HQ is right in Manak Nagar, Lucknow — direct local ecosystem!',
    whatTheyPayFor: 'Fix broken railway operations, track crack detection, predictive maintenance, fog-safety visibility, coach/wagon defects, signalling, IoT sensors & passenger services.',
    portalUrl: 'https://innovation.indianrailways.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleaseDetail.aspx?PRID=1994501&reg=3&lang=1',
    steps: [
      'Create an account on the Indian Railways Innovation Portal (plus check the Feb 2026 RailTech Portal).',
      'Pick a live railway problem statement matching safety, maintenance, or reliability.',
      'Submit proposal; selected innovators receive up to 50% funding & guaranteed trial path.',
    ],
  },
  {
    id: 'GOV-UP-STARTINUP',
    sector: 'up_lucknow',
    ministry: 'Govt of Uttar Pradesh (Dept. of IT & Electronics)',
    title: 'UP Startup Policy 2026 — StartInUP Grants & Sustenance',
    payout: '₹20k/mo (2 yrs) + ₹10L Prototype + ₹15L Seed (+50% bonus)',
    equityTerms: 'Non-dilutive grants · Up to ₹5 Cr matching grant',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling / Open',
    individualEligible: false,
    lucknowAngle: 'Headquartered in Lucknow (UP IT City / incubators at IIM-L, IIIT-L, AKTU, SGPGI, BBD).',
    whatTheyPayFor: 'Building software, AI, hardware prototypes, AgriTech, climate, rural impact, or deep-tech products incorporated in Uttar Pradesh.',
    portalUrl: 'https://startinup.up.gov.in/',
    sourceUrl: 'https://invest.up.gov.in/uttar-pradesh-startup-policy-2026/',
    steps: [
      'Get DPIIT Startup India recognition & incorporate in Uttar Pradesh (e.g., Lucknow).',
      'Register on startinup.up.gov.in and attach a recognized UP incubator.',
      'Apply for Sustenance Allowance (₹20,000/mo), Prototype Grant (₹10L), and Seed Capital (₹15L).',
    ],
  },
  {
    id: 'GOV-DRDO-TDF',
    sector: 'defence',
    ministry: 'Ministry of Defence — DRDO',
    title: 'DRDO Technology Development Fund (TDF)',
    payout: 'Up to ₹50 Crore per project',
    equityTerms: '0% equity (covers up to 90% of project cost)',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling per Problem Statement',
    individualEligible: false,
    lucknowAngle: 'Strong fit for Lucknow defence MSMEs & UP Defence Corridor partners.',
    whatTheyPayFor: 'Indigenizing broken, imported, or missing Tri-Services components, electronics, software simulation, propulsion & dual-use defence systems (TRL 3+).',
    portalUrl: 'https://tdf.drdo.gov.in/',
    sourceUrl: 'https://www.indiascienceandtechnology.gov.in/funding-opportunities/startups/drdo-tdf-technology-development-fund',
    steps: [
      'Must be Indian-owned (≥51% resident Indian) entity / DPIIT startup / MSME.',
      'Review open DRDO problem statements and submit PoC (TRL 3+) bid.',
      'Milestone-based disbursement up to 90% of total R&D budget.',
    ],
  },
  {
    id: 'GOV-IDEX-ADITI',
    sector: 'defence',
    ministry: 'Ministry of Defence (iDEX — ADITI)',
    title: 'ADITI (Acing Development of Innovative Technologies with iDEX)',
    payout: 'Up to ₹25 Crore per project',
    equityTerms: '0% equity grant-in-aid',
    status: 'RECURRING',
    deadline: 'Recurring cohorts (ADITI 4.0 closed May 2026; watch 2027 call)',
    individualEligible: false,
    whatTheyPayFor: '25+ high-priority critical military problem statements across Army, Navy, Air Force & Defence Space (EW, AI, hypersonics, satellite comms, autonomous systems).',
    portalUrl: 'https://idex.gov.in/',
    sourceUrl: 'https://www.indiascienceandtechnology.gov.in/funding-opportunities/startups/aditi-acing-development-innovative-technologies-idex',
    steps: [
      'Watch idex.gov.in for ADITI 5.0 cohort release.',
      'Map your solution strictly to one published military problem statement.',
    ],
  },
  {
    id: 'GOV-IDEX-DISC',
    sector: 'defence',
    ministry: 'Ministry of Defence (Army Design Bureau & iDEX)',
    title: 'Defence India Startup Challenge (DISC 14+)',
    payout: 'Up to ₹1.5 Crore (SPARK Grant)',
    equityTerms: '0% equity · Path to procurement',
    status: 'RECURRING',
    deadline: 'Recurring cohorts (82 problem statements in DISC 14)',
    individualEligible: true,
    whatTheyPayFor: 'Specific field-reported issues straight from Indian Army, Navy, Air Force & Coast Guard units — broken gear, cold-weather ops, night vision, AI logistics & vehicle repair.',
    portalUrl: 'https://idex.gov.in/',
    sourceUrl: 'https://www.startupgrantsindia.com/defence-india-startup-challenge-14-defence-innovation-organisation-423',
    steps: [
      'Download the active DISC problem-statement booklet from idex.gov.in.',
      'Apply through iDEX Partner Incubator (e.g., IIT Kanpur SIIC nearby to Lucknow!).',
    ],
  },
  {
    id: 'GOV-CSIC-2',
    sector: 'ai_cyber',
    ministry: 'MeitY & DSCI (Govt of India)',
    title: 'Cyber Security Innovation Challenge (CSIC) 2.0',
    payout: 'Multi-lakh/crore prizes (CSGC 2.0 paid ₹6.85 Cr)',
    equityTerms: 'Non-dilutive prize + national security access',
    status: 'JUST LAUNCHED',
    deadline: 'Just Launched 15 Dec 2026 — Open!',
    individualEligible: true,
    whatTheyPayFor: 'Building real defensive cybersecurity tools, AI threat detection, fraud shields, and securing critical Indian digital infrastructure.',
    portalUrl: 'https://www.dsci.in/content/cyber-security-innovation-challenge-2.0',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2351326',
    steps: [
      'Visit DSCI CSIC 2.0 page to read the active problem tracks launched 15 Dec 2026.',
      'Form a small team / startup submission targeting national cyber gaps.',
    ],
  },
  {
    id: 'GOV-INDIAAI-CH',
    sector: 'ai_cyber',
    ministry: 'MeitY — IndiaAI Mission (AIKosh)',
    title: 'IndiaAI Innovation Challenge 2026 (MSME–ODR & Governance)',
    payout: '₹5.25 Crore prize pool (₹25 Lakh pilot awards)',
    equityTerms: 'Pilot grant + govt deployment track',
    status: 'OPEN / ROLLING',
    deadline: 'Check active tracks on AIKosh',
    individualEligible: false,
    whatTheyPayFor: 'AI solutions fixing MSME dispute resolution (ODR), municipal/urban governance, Indian language automation, and public service bottlenecks.',
    portalUrl: 'https://aikosh.indiaai.gov.in/',
    sourceUrl: 'https://aikosh.indiaai.gov.in/home/competitions/details/fd1889f2-bcd8-477b-aa36-901cc0941ed9',
    steps: [
      'Register on AIKosh (IndiaAI datasets & competitions portal).',
      'Strong overlap with your existing B2B AI suite (WhatsApp/Invoice/Tender copilots!).',
    ],
  },
  {
    id: 'GOV-NCIIPC-AI',
    sector: 'bounty',
    ministry: 'NCIIPC & Startup India',
    title: 'NCIIPC Startup India AI Grand Challenge',
    payout: '₹88 Lakh prize pool',
    equityTerms: 'Cash prize + critical infra adoption',
    status: 'RECURRING',
    deadline: 'Watch active cohort on portal',
    individualEligible: true,
    whatTheyPayFor: 'AI systems that detect vulnerabilities, phishing, deepfakes, and cyber anomalies affecting India’s critical information infrastructure.',
    portalUrl: 'https://ai-grand-challenge.in/',
    sourceUrl: 'https://ai-grand-challenge.in/',
    steps: [
      'Check ai-grand-challenge.in for active problem statements & evaluation dates.',
      'Ideal for AI/security engineers who want cash prizes without raising VC.',
    ],
  },
  {
    id: 'GOV-CDAC-BOSS',
    sector: 'bounty',
    ministry: 'MeitY — C-DAC (Software Samprabhuta Mission)',
    title: 'BOSS OS & Sovereign Software Bug Bounty Challenges',
    payout: '₹5 Lakh host/event + vulnerability bounties',
    equityTerms: 'Direct cash reward per verified bug',
    status: 'RECURRING',
    deadline: 'Periodic national 36-hour sprints',
    individualEligible: true,
    whatTheyPayFor: 'Finding and fixing security bugs or vulnerabilities in India’s sovereign government OS (BOSS GNU/Linux) and public software stacks.',
    portalUrl: 'https://www.cdac.in/index.aspx?id=dl_Bug-Bounty-21.04.2026',
    sourceUrl: 'https://www.cdac.in/index.aspx?id=dl_Bug-Bounty-21.04.2026',
    steps: [
      'Track C-DAC & CERT-In advisories for upcoming 2027 bug bounty windows.',
      'Report responsibly under documented scope rules.',
    ],
  },
  {
    id: 'GOV-INSPACE',
    sector: 'space_science',
    ministry: 'IN-SPACe / ISRO (Dept. of Space)',
    title: 'IN-SPACe Seed Fund Scheme & Technology Adoption Fund',
    payout: 'Up to ₹1 Crore seed grant',
    equityTerms: 'Grant-in-aid + ISRO lab/testing access',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling cycles (check latest call)',
    individualEligible: false,
    whatTheyPayFor: 'Space tech, satellite imagery analytics, Earth observation AI, propulsion, comms & downstream urban/agri applications.',
    portalUrl: 'https://www.inspace.gov.in/',
    sourceUrl: 'https://www.indiascienceandtechnology.gov.in/funding-opportunities/startups/space',
    steps: [
      'Register on inspace.gov.in digital platform.',
      'Target downstream AI/EO analytics if building software rather than rockets.',
    ],
  },
  {
    id: 'GOV-BIRAC-BIG',
    sector: 'space_science',
    ministry: 'Dept. of Biotechnology — BIRAC',
    title: 'Biotechnology Ignition Grant (BIG) Scheme',
    payout: 'Up to ₹50 Lakh (18 months)',
    equityTerms: '0% equity grant-in-aid',
    status: 'RECURRING',
    deadline: 'Twice yearly (Jan & Jul windows)',
    individualEligible: true,
    lucknowAngle: 'Lucknow hosts CDRI, NBRI, IITR & SGPGI BioNEST — huge local biotech ecosystem!',
    whatTheyPayFor: 'Turning early healthcare, diagnostics, biotech, MedTech, or AI-bio ideas into validated proofs-of-concept.',
    portalUrl: 'https://birac.nic.in/big.php',
    sourceUrl: 'https://birac.nic.in/big.php',
    steps: [
      'Check birac.nic.in/big.php for the next call opening in early 2027.',
      'Partner with a BioNEST incubator (available locally in Lucknow!).',
    ],
  },
  {
    id: 'GOV-MEITY-TIDE',
    sector: 'ai_cyber',
    ministry: 'MeitY Startup Hub (MSH)',
    title: 'TIDE 2.0 & SAMRIDH (ICT, AI, IoT & Robotics Grants)',
    payout: '₹4L–₹7L EiR/Grant · Up to ₹40L SAMRIDH match',
    equityTerms: 'Grant via 51 TIDE incubators (low/0% equity)',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling via partner incubators',
    individualEligible: true,
    lucknowAngle: 'Nearby IIT Kanpur SIIC & UP incubators run active MeitY TIDE 2.0 cohorts.',
    whatTheyPayFor: 'AI, IoT, SaaS, blockchain, robotics & civic-tech prototypes addressing Indian societal challenges.',
    portalUrl: 'https://msh.meity.gov.in/schemes/tide',
    sourceUrl: 'https://msh.meity.gov.in/',
    steps: [
      'Apply on msh.meity.gov.in and select an active TIDE 2.0 incubator.',
      'Pitch a clear MVP addressing SME productivity, health, agri, or governance.',
    ],
  },
  {
    id: 'GOV-BHASHINI',
    sector: 'ai_cyber',
    ministry: 'Digital India Corporation (MeitY)',
    title: 'Digital India Bhashini — Language AI Startup Challenges',
    payout: 'Challenge prizes + free sovereign APIs & pilots',
    equityTerms: '0% equity + govt ministry integration',
    status: 'OPEN / ROLLING',
    deadline: 'Rolling hackathons & tenders',
    individualEligible: true,
    whatTheyPayFor: 'Voice/chat apps in Hindi, Awadhi, and all 22 Indian languages for citizen services, banking, health & railways.',
    portalUrl: 'https://bhashini.gov.in/sahyogi/startup',
    sourceUrl: 'https://bhashini.gov.in/sahyogi/startup',
    steps: [
      'Access Bhashini APIs free and watch for Sahyogi startup hackathons.',
      'Direct synergy with WhatsApp voice/chat AI products (e.g., Chatterdesk/Mediqo)!',
    ],
  },
  {
    id: 'GOV-MYGOV-PORTAL',
    sector: 'bounty',
    ministry: 'MyGov — Innovate India',
    title: 'MyGov InnovateIndia (All Ministry Prize Challenges)',
    payout: '₹50,000 – ₹1 Crore+ per challenge',
    equityTerms: 'Cash prize / govt pilot contract',
    status: 'OPEN / ROLLING',
    deadline: 'Updated weekly across ministries',
    individualEligible: true,
    whatTheyPayFor: 'Central hub where EVERY ministry posts open hackathons, policy consultations, app builds, logo/design prizes & problem statements.',
    portalUrl: 'https://innovateindia.mygov.in/',
    sourceUrl: 'https://innovateindia.mygov.in/',
    steps: [
      'Bookmark innovateindia.mygov.in and check our daily 4h refresh feed below.',
      'Also watch DoT 5G Innovation Hackathon & NIDHI-PRAYAS (₹10L hardware prototype).',
    ],
  },
];

export const GOVT_PREDICTIONS: GovtPrediction[] = [
  {
    id: 'GP-IDEX-Q1',
    sector: 'defence',
    title: 'iDEX releases next Open Challenge & DISC/ADITI problem-statement cycle in Q1 2027 (focus: counter-drone, AI EW & cold-weather repair)',
    chancePct: 86,
    window: 'Jan–Mar 2027',
    driver: 'Quarterly iDEX collection cadence + 31 Dec 2026 Open Challenge cutoff + rising drone/border modernization.',
    action: 'Draft a reusable 4-PDF technical template now so you can submit immediately when Q1 opens.',
  },
  {
    id: 'GP-RAIL-RDSO',
    sector: 'railways',
    title: 'Indian Railways (via RailTech Portal & RDSO Lucknow) expands AI predictive-maintenance & fog-safety tenders',
    chancePct: 84,
    window: 'Jan–Jun 2027',
    driver: 'InnoRail India 2026 (hosted at RDSO Lucknow, Nov 2026) prioritized AI/IoT condition monitoring & North India winter fog disruptions.',
    action: 'Prototype a camera/sensor-based fog visibility, rail-defect, or station-crowd alert demo.',
  },
  {
    id: 'GP-CSIC-CYBER',
    sector: 'ai_cyber',
    title: 'MeitY/DSCI follows CSIC 2.0 (launched 15 Dec 2026) with ₹1–5 Cr pilot grants for AI breach & payment-fraud defense',
    chancePct: 81,
    window: 'Q1–Q2 2027',
    driver: 'Global frontier breaches (incl. Gemini) + India Jan 1 UPI/SIM-binding transition + CERT-In tampering alerts.',
    action: 'Submit fraud-shield / maker-checker verification modules directly aligned to MSME safety.',
  },
  {
    id: 'GP-INDIAAI-PILOT',
    sector: 'ai_cyber',
    title: 'IndiaAI Mission launches additional ₹25L–₹1 Cr municipal, clinic & SME workflow challenges on AIKosh',
    chancePct: 83,
    window: 'H1 2027',
    driver: 'Success of ₹5.25 Cr MSME-ODR & Transforming Governance 2026 calls + MeitY AI draft closing 31 Jan.',
    action: 'Keep a Hindi/English WhatsApp + voice citizen-service demo ready on Bhashini + open-weight models.',
  },
  {
    id: 'GP-UP-STARTINUP',
    sector: 'up_lucknow',
    title: 'StartInUP disburses larger prototype & deep-tech cohorts (2× CoE bonus) for Lucknow IT/Biotech/AI startups ahead of FY27–28 budget',
    chancePct: 79,
    window: 'Jan–Apr 2027',
    driver: 'UP Startup Policy 2026 active rollout + Lucknow biotech museum / IT corridor push.',
    action: 'Register DPIIT + StartInUP with a local Lucknow incubator (IIM-L / IIIT-L / AKTU) before Q4 FY27 ends.',
  },
  {
    id: 'GP-SPACE-EO',
    sector: 'space_science',
    title: 'IN-SPACe opens new Earth-Observation & AI-analytics grant calls following $350M record CY26 Indian space funding',
    chancePct: 77,
    window: '2027',
    driver: 'Privately led EO satellite constellation PPP + Skyroot Vikram-1 orbital milestone.',
    action: 'Explore satellite imagery + weather analytics add-ons for construction/agriculture apps.',
  },
];
