import type { LabPrediction } from './predictionLab';

export interface TransportEraRow {
  id: string;
  era: string;
  span: 'past' | 'present' | 'future';
  primaryModes: string;
  powerSource: string;
  topSpeed: string;
  personalVehicleNeeded: 'No (Walking / Animal)' | 'Rare (Elite)' | 'Required (Mass Ownership)' | 'Optional (Shared EV / Metro)' | 'Mostly Obsolete (Autonomous Pods)' | 'No on Earth / Yes Off-World' | 'Obsolete (Telepresence + Pods)';
  lucknowOrGlobalImpact: string;
  summary: string;
  deepDive: string[];
  googleQuery: string;
  sources: Array<{ label: string; url: string }>;
}

export interface FieldEvolutionRow {
  id: string;
  field: string;
  iconKey: string;
  badgeTone: 'blue' | 'teal' | 'gold' | 'coral' | 'amber';
  previousEra: string;
  today2026: string;
  future50_100y: string;
  future500_5000y: string;
  vehicleDependency: string;
  summary: string;
  deepDive: string[];
  googleQuery: string;
  sources: Array<{ label: string; url: string }>;
}

export const TRANSPORT_ERAS: TransportEraRow[] = [
  {
    id: 'TR-3500BCE',
    era: '3500 BCE – 500 BCE',
    span: 'past',
    primaryModes: 'Foot travel, pack animals, spoked-wheel ox/horse carts, reed & timber river boats',
    powerSource: 'Human & animal muscle + river current + wind sails',
    topSpeed: '5–15 km/h (~30 km/day)',
    personalVehicleNeeded: 'No (Walking / Animal)',
    lucknowOrGlobalImpact: 'Indus & Gangetic river corridors shaped where every ancient Indian city could exist.',
    summary: 'Trade and warfare were tightly limited by calorie cost of horses, bullocks, and wooden sailing craft.',
    deepDive: [
      'Before mechanized engines, almost 95% of humans rarely traveled farther than ~30–50 km from birthplace in a lifetime. Domestication of the horse and invention of the wheel enabled empires, caravans, and maritime spice trade across the Arabian Sea.',
      'Personal "vehicles" as machines did not exist; carts were slow agricultural or military wealth assets.',
    ],
    googleQuery: 'history of transportation ancient wheel carts ships',
    sources: [{ label: 'Wikipedia: History of Transport', url: 'https://en.wikipedia.org/wiki/History_of_transport' }],
  },
  {
    id: 'TR-1804',
    era: '1804 – 1903 CE (Rail & Steam Era)',
    span: 'past',
    primaryModes: 'Steam locomotives (1853 in India), iron steamships, horse tramways, safety bicycles (1885)',
    powerSource: 'Coal-fired steam boilers',
    topSpeed: '60–110 km/h (rail)',
    personalVehicleNeeded: 'Rare (Elite)',
    lucknowOrGlobalImpact: 'Charbagh / Oudh & Rohilkhand Railway connected Lucknow across North India in hours instead of weeks.',
    summary: 'First time in human history overland land travel beat the speed of a galloping horse.',
    deepDive: [
      'Steam railways shattered centuries-old geographic isolation, enabling national markets, standardized time zones, and industrial factories.',
      'Personal ownership remained limited to bicycles and horse carriages; almost everyone used shared scheduled trains and trams.',
    ],
    googleQuery: 'Indian Railways history 1853 steam locomotive industrial revolution',
    sources: [{ label: 'Wikipedia: Rail Transport in India', url: 'https://en.wikipedia.org/wiki/History_of_rail_transport_in_India' }],
  },
  {
    id: 'TR-1908',
    era: '1908 – 2020 CE (Auto & Jet Age)',
    span: 'past',
    primaryModes: 'Internal-combustion cars, motorcycles/scooters, diesel/electric trains, commercial jetliners, Apollo rockets',
    powerSource: 'Petroleum (gasoline/diesel/jet fuel) & grid electricity',
    topSpeed: '900 km/h (jets) · 40,000 km/h (rockets)',
    personalVehicleNeeded: 'Required (Mass Ownership)',
    lucknowOrGlobalImpact: 'Suburban sprawl across Gomti Nagar & Ring Roads made personal cars & two-wheelers mandatory for work.',
    summary: 'Cities globally redesigned around asphalt highways, garages, and private automobile ownership.',
    deepDive: [
      'Mass production (Model T → modern highways → India’s 2-wheeler & hatchback boom) turned the private car or scooter into an economic necessity for daily commuting.',
      'Aviation shrank intercontinental travel from months on ships to <15 hours.',
    ],
    googleQuery: 'automobile jet age transport revolution 20th century',
    sources: [{ label: 'Wikipedia: Jet Age & Automobile History', url: 'https://en.wikipedia.org/wiki/Automobile' }],
  },
  {
    id: 'TR-2026',
    era: '2026 Today (EV, Metro & Reusable Space)',
    span: 'present',
    primaryModes: 'EVs & hybrids, 2-wheelers, urban Metro networks (Lucknow Metro), high-speed rail, cargo drones, reusable rockets',
    powerSource: 'Li-ion batteries, grid solar/coal, SAF/jet fuel, liquid methane/LOX',
    topSpeed: '350 km/h (bullet rail) · Mach 25 (orbital launch)',
    personalVehicleNeeded: 'Optional (Shared EV / Metro)',
    lucknowOrGlobalImpact: 'Metro expansion + EVs + ride-hailing reduce single-car need centrally, though outer routes still need private vehicles.',
    summary: 'Transitional inflection point: electrification + AI driver-assistance + rapid metro/rail buildout.',
    deepDive: [
      'In 2026, vehicle necessity depends heavily on city density: dense Metro corridors require no car, whereas peripheral Tier-2/rural zones still depend on two-wheelers or personal cars.',
      'Reusable orbital rockets simultaneously slash space-freight costs toward commercial viability.',
    ],
    googleQuery: 'EV autonomous vehicles India high speed rail 2026 2027',
    sources: [{ label: 'Wikipedia: Electric Vehicle Industry', url: 'https://en.wikipedia.org/wiki/Electric_vehicle' }],
  },
  {
    id: 'TR-2050',
    era: '2027 – 2076 (50 Years Ahead)',
    span: 'future',
    primaryModes: 'Autonomous robotaxis, eVTOL vertical air taxis, autonomous freight trucks, 350–500 km/h high-speed rail, hybrid-electric regional planes',
    powerSource: 'Solid-state batteries, clean solar-grid hydrogen, SMR electricity',
    topSpeed: '500 km/h (rail) · 320 km/h (eVTOL)',
    personalVehicleNeeded: 'Mostly Obsolete (Autonomous Pods)',
    lucknowOrGlobalImpact: 'Door-to-door Lucknow–Delhi rail (~2h), automated e-rickshaw/EV pods, minimal private parking garages.',
    summary: 'Cars transition from something you buy & drive into an invisible on-demand utility summoned in 90 seconds.',
    deepDive: [
      'Why private car ownership declines steeply: an average private car sits parked 95% of the day. Autonomous shared EV fleets achieve ~50–60% lower cost per km than owning, insuring, parking, and maintaining a personal car.',
      'Personal vehicles survive mainly for rural/agricultural utility, adventure recreation, and VIP security.',
    ],
    googleQuery: 'autonomous robotaxis eVTOL urban air mobility 2040 forecast',
    sources: [{ label: 'Google Search: Autonomous Robotaxi Adoption 2040', url: 'https://www.google.com/search?q=autonomous+robotaxi+replacing+car+ownership+forecast' }],
  },
  {
    id: 'TR-2126',
    era: '2076 – 2126 (100 Years Ahead)',
    span: 'future',
    primaryModes: 'Vacuum-tube maglev corridors (~1,000+ km/h), orbital point-to-point ballistic hops (<60 min anywhere on Earth), cislunar nuclear/solar tugs',
    powerSource: 'Clean renewables + compact fission/fusion power',
    topSpeed: '1,200 km/h (maglev) · Mach 20 (suborbital)',
    personalVehicleNeeded: 'No on Earth / Yes Off-World',
    lucknowOrGlobalImpact: 'Lucknow connected via continental underground maglev; intercontinental travel drops under 1 hour.',
    summary: 'Cities reclaim ~30% of road/parking land for parks and housing as automated underground & pneumatic transit dominates.',
    deepDive: [
      'High-speed vacuum maglev runs silently underground without weather or fog delays (ending Lucknow winter-fog airport cancellations!).',
      'Vehicles DO remain critical off-world: pressurized Lunar and Mars rovers are mandatory whenever humans step outside dome habitats.',
    ],
    googleQuery: 'vactrain maglev orbital point to point transport future',
    sources: [{ label: 'Wikipedia: Vactrain / Maglev', url: 'https://en.wikipedia.org/wiki/Vactrain' }],
  },
  {
    id: 'TR-2526',
    era: '2126 – 2526 (500 Years Ahead)',
    span: 'future',
    primaryModes: 'Orbital tether skyhooks & space elevators, continuous-thrust fusion interplanetary liners, 0.1c–0.2c laser-sail interstellar probes',
    powerSource: 'D-He3 / inertial fusion + orbital gigawatt beamed-power arrays',
    topSpeed: '100+ km/s (Earth–Mars in weeks) · 0.2c (probes)',
    personalVehicleNeeded: 'No on Earth / Yes Off-World',
    lucknowOrGlobalImpact: 'Physical daily commuting virtually ends for knowledge/remote work; travel becomes strictly experiential or cargo/industrial.',
    summary: 'Moving across the Solar System (Earth ↔ Moon ↔ Mars ↔ Belt) takes days to weeks rather than years.',
    deepDive: [
      'At Type-I energy levels (~10¹⁶–10¹⁷ W), chemical rockets look as slow and quaint as wooden sailing ships look to us in 2026.',
      'Reaching orbit via electromagnetic launch tracks or orbital tethers removes most fuel-mass penalties.',
    ],
    googleQuery: 'fusion propulsion space elevator skyhook interplanetary transport',
    sources: [{ label: 'Wikipedia: Non-rocket Spacelaunch', url: 'https://en.wikipedia.org/wiki/Non-rocket_spacelaunch' }],
  },
  {
    id: 'TR-7026',
    era: '3026 – 7026 (1,000 to 5,000 Years Ahead)',
    span: 'future',
    primaryModes: 'Sub-light fusion/antimatter starships, self-replicating asteroid craft, laser-highway relays, instantaneous neural/robotic telepresence',
    powerSource: 'Solar Dyson-swarm beamed energy & matter-antimatter/fusion reactors',
    topSpeed: '0.05c–0.3c (interstellar) · Speed of light c (digital/telepresence)',
    personalVehicleNeeded: 'Obsolete (Telepresence + Pods)',
    lucknowOrGlobalImpact: 'To visit another city or planetary ring instantly, you beam your consciousness/interface into a local robotic avatar at speed c — zero physical vehicle required.',
    summary: 'Physical mass travels slowly for permanent relocation or cargo; minds & perception travel at the speed of light.',
    deepDive: [
      'Physics forbids faster-than-light mass motion, so 5,000 years ahead civilizations optimize TWO tiers: (1) massive multi-century interstellar arks for physical expansion across 50–250 ly, and (2) light-speed robotic avatar telepresence inside a solar system so daily "transport" disappears entirely.',
      'Thus, the 5,000-year answer to "are personal vehicles required?": NO for 99% of Earth & orbital life; YES only for rugged planetary exploration, mining, and star-system colonization.',
    ],
    googleQuery: 'future transport 1000 years interstellar ark telepresence physics',
    sources: [{ label: 'Wikipedia: Generation Ship & Telepresence', url: 'https://en.wikipedia.org/wiki/Generation_ship' }],
  },
];

export const ALL_INDUSTRY_FIELDS: FieldEvolutionRow[] = [
  {
    id: 'IND-TECH',
    field: 'Technology, AI & Compute',
    iconKey: 'cpu',
    badgeTone: 'blue',
    previousEra: 'Abacus → mechanical gears → vacuum tubes → silicon microchips & early internet.',
    today2026: 'Agentic LLMs, multimodal reasoning, robotics, cloud GPUs, quantum prototypes, cybersecurity arms race.',
    future50_100y: 'Artificial super-intelligence ecosystems, room-temp photonics/quantum compute, brain-computer interfaces, self-healing software.',
    future500_5000y: 'Matrioshka/orbital solar compute swarms, atomically precise engineering, near-Thermodynamic Landauer-limit computation.',
    vehicleDependency: 'Eliminates ~60% of physical office commutes via immersive telepresence.',
    summary: 'Computes double exponentially even as silicon yields to photonics, 3D chips, and orbital solar arrays.',
    deepDive: [
      'Over 50–100 years, software stops being "written manually" and instead behaves like autonomous verifiable infrastructure that designs drugs, grids, and factories.',
      'Over 500–5,000 years, waste heat forces massive AI/compute clusters off Earth into cold shaded orbital swarms powered directly by sunlight.',
    ],
    googleQuery: 'future of computing AI photonics quantum 100 years',
    sources: [{ label: 'Wikipedia: Technological Singularity & Compute', url: 'https://en.wikipedia.org/wiki/Moore%27s_law' }],
  },
  {
    id: 'IND-TRANSPORT',
    field: 'Transportation, Mobility & Vehicles',
    iconKey: 'car',
    badgeTone: 'gold',
    previousEra: 'Carts & wooden ships → steam rail → gasoline cars & commercial jetliners.',
    today2026: 'EV transition, high-speed rail, ride-hailing, autonomous pilot fleets, reusable rockets (Starship/Falcon).',
    future50_100y: 'Autonomous pod fleets end private car necessity in cities; eVTOLs, underground vactrain maglev & suborbital hops.',
    future500_5000y: 'Space elevators, fusion interplanetary liners, pressurized Mars/Moon rovers & light-speed robotic avatar telepresence.',
    vehicleDependency: 'Private car ownership shifts from Mandatory (1950–2026) → Optional (2040) → Obsolete in Earth cities (2100+).',
    summary: 'Humans stop sitting in steering-wheel traffic; cities become walkable while cargo & off-world pods automate logistics.',
    deepDive: [
      'Tomorrow through 2040: Personal EVs/2-wheelers remain needed in Tier-2/rural areas (including outer Lucknow), while shared autonomy lowers ride costs dramatically.',
      'In 100–500 years: Physical vehicles on Earth are shared autonomous pods or rail capsules; specialized pressurized vehicles stay essential ONLY for Moon/Mars/asteroid terrain.',
    ],
    googleQuery: 'future of transportation vehicles autonomous hyperloop space transport',
    sources: [{ label: 'Wikipedia: Future of Transport', url: 'https://en.wikipedia.org/wiki/Sustainable_transport' }],
  },
  {
    id: 'IND-MFG',
    field: 'Manufacturing & Industrial Production',
    iconKey: 'factory',
    badgeTone: 'amber',
    previousEra: 'Artisan blacksmithing → coal assembly lines → programmable factory arms.',
    today2026: 'Dark factories, industrial 3D metal printing, humanoid pilots, India PLI & Defence corridor builds.',
    future50_100y: 'Autonomous robotic nanofactories, circular 99% material recycling, zero-gravity orbital alloy/fiber-optic fabs.',
    future500_5000y: 'Self-replicating lunar/asteroid mining fleets building megastructures, solar sails & habitats at near-zero marginal labor.',
    vehicleDependency: 'Requires autonomous electric cargo drones, heavy rail & orbital mass-drivers rather than human-driven trucks.',
    summary: 'Manufacturing detaches from low-wage human labor and moves toward local on-demand atomic/3D synthesis + orbital mining.',
    deepDive: [
      'Once energy and humanoid/robotic dexterity drop below human cost (~2035–2050), physical goods drop sharply in price, shifting competition to raw minerals, energy, and intellectual property.',
    ],
    googleQuery: 'lights out manufacturing humanoid robots future industry',
    sources: [{ label: 'Wikipedia: Lights Out Manufacturing', url: 'https://en.wikipedia.org/wiki/Lights_out_(manufacturing)' }],
  },
  {
    id: 'IND-AGRI',
    field: 'Agriculture, Food & Water',
    iconKey: 'sprout',
    badgeTone: 'teal',
    previousEra: 'Rain-fed subsistence farming → tractors, synthetic fertilizer & Green Revolution irrigation.',
    today2026: 'Precision drip/drone spraying, CRISPR crops, cold-chain sensors, solar pumps across UP & global farms.',
    future50_100y: 'Precision fermentation & cellular proteins cut livestock land 80%; solar desalination + vertical hydroponic towers in dry zones.',
    future500_5000y: 'Closed-loop bioreactors & orbital greenhouse domes recycle 99.9% of water/nutrients indefinitely across Earth, Mars & space habitats.',
    vehicleDependency: 'Autonomous agricultural swarm bots replace manned tractors; local vertical farms slash long-haul food trucking.',
    summary: 'Food security breaks free from unpredictable monsoons and arable land constraints via biotech + abundant clean energy.',
    deepDive: [
      'Even in agricultural belts like Uttar Pradesh, pairing satellite soil analytics, drought/heat-resilient gene-edited seeds, and solar cold storage prevents climate shocks.',
    ],
    googleQuery: 'future of agriculture vertical farming precision fermentation desalination',
    sources: [{ label: 'Wikipedia: Vertical Farming', url: 'https://en.wikipedia.org/wiki/Vertical_farming' }],
  },
  {
    id: 'IND-MED',
    field: 'Medicine, Healthcare & Longevity',
    iconKey: 'heart',
    badgeTone: 'coral',
    previousEra: 'Herbal remedies & high mortality → antibiotics, vaccines, X-rays & modern surgery.',
    today2026: 'mRNA platforms, AI protein design, robotic surgery, telemedicine, digital triage (Mediqo era).',
    future50_100y: 'Personalized CRISPR cures, 3D-bioprinted organs, nano-diagnostics, significant reversal of cellular aging.',
    future500_5000y: 'Biological maintenance turns fatal diseases historical; cognitive/neural backups & multi-century healthy lifespans.',
    vehicleDependency: 'Autonomous drone defibrillator/organ delivery + home robotic care cuts emergency ambulance delays.',
    summary: 'Healthcare shifts from reactive hospital sick-care to continuous predictive molecular repair.',
    deepDive: [
      'Look back 100 years (pre-penicillin, life expectancy ~35–40 in India) vs 2026 (~71+ years). Compounding biotech + AI will likely produce an even larger leap over the next century.',
    ],
    googleQuery: 'future of medicine CRISPR longevity bioprinting AI healthcare',
    sources: [{ label: 'Wikipedia: Life Extension & Regenerative Medicine', url: 'https://en.wikipedia.org/wiki/Regenerative_medicine' }],
  },
  {
    id: 'IND-ENERGY',
    field: 'Energy, Mining & Materials',
    iconKey: 'zap',
    badgeTone: 'gold',
    previousEra: 'Wood & waterwheels → coal steam → oil/gas pipelines & fission reactors.',
    today2026: 'Utility solar + Li-ion storage beating coal on LCOE, grid buildout, critical minerals race (lithium, copper, rare earths).',
    future50_100y: 'Commercial fusion power + deep geothermal + perovskite/orbital solar beaming; deep-sea & lunar Helium-3 prospecting.',
    future500_5000y: 'Mercury/asteroid automated metal & silicon harvesting powering Dyson-swarm energy collectors (~10²⁰–10²⁶ W).',
    vehicleDependency: 'Shifts energy movement from oil tankers & coal trains to HVDC cables, beamed power & hydrogen/ammonia ships.',
    summary: 'Energy transitions from scarce dug-up fossil fuels to abundant harvested planetary & stellar radiation.',
    deepDive: [
      'Every civilizational leap (bronze → coal → oil → electricity) doubled or multiplied available watts per person. Abundant clean energy unlocks everything else — water, minerals, housing, and space flight.',
    ],
    googleQuery: 'future energy fusion orbital solar Kardashev scale mining asteroids',
    sources: [{ label: 'Wikipedia: Fusion Power', url: 'https://en.wikipedia.org/wiki/Fusion_power' }],
  },
  {
    id: 'IND-GOV',
    field: 'Finance, Law, Governance & Work',
    iconKey: 'landmark',
    badgeTone: 'blue',
    previousEra: 'Metallic coins & feudal taxation → central banks, stock exchanges & nation-state parliaments.',
    today2026: 'Real-time rails (India UPI, CBDCs), digital IDs, MeitY AI rules, gig & B2B SaaS economies.',
    future50_100y: 'Machine-audited smart budgets, AI co-regulated courts, compute-dividend / UBI models as physical labor automates.',
    future500_5000y: 'Polycentric continental & planetary federations; light-speed communication delays keep each star system legally sovereign.',
    vehicleDependency: 'Remote-first digital civic services eliminate millions of trips to government offices & courts.',
    summary: 'Work shifts from repetitive labor toward creative direction, verification, care, stewardship & frontier exploration.',
    deepDive: [
      'As AI and robots produce essential goods at minimal cost, social contracts evolve toward universal baseline security paired with human meaning, research, arts, and community roles.',
    ],
    googleQuery: 'future of work governance UBI AI economy 2100',
    sources: [{ label: 'Wikipedia: Post-scarcity Economy', url: 'https://en.wikipedia.org/wiki/Post-scarcity' }],
  },
  {
    id: 'IND-DEFENSE',
    field: 'Defense, Cyber & Space Security',
    iconKey: 'shield',
    badgeTone: 'coral',
    previousEra: 'Swords & forts → artillery & tanks → nuclear deterrence & satellite reconnaissance.',
    today2026: 'Autonomous drones, cyber breaches (Gemini), EW, iDEX/DRDO defence tech, planetary radar.',
    future50_100y: 'Orbital defense grids, autonomous swarm deterrence, post-quantum cryptography, active asteroid-deflection nets.',
    future500_5000y: 'Planetary-scale climate/meteor/solar-flare shields + interplanetary treaty verification systems.',
    vehicleDependency: 'Crewed fighter jets & tanks largely replaced by autonomous air/sea/orbital swarms and cyber defense.',
    summary: 'Security moves decisively from human infantry & manned vehicles into autonomous deterrence, cyber immunity & planetary defense.',
    deepDive: [
      'Dec 2026 conflicts (autonomous drones, cyber model-theft) already show manned legacy hardware yielding rapidly to networked software & unmanned systems.',
    ],
    googleQuery: 'future of defense autonomous drones cyber planetary defense',
    sources: [{ label: 'Wikipedia: Planetary Defense', url: 'https://en.wikipedia.org/wiki/Asteroid_impact_avoidance' }],
  },
];

export const CROSS_DOMAIN_PREDICTIONS: LabPrediction[] = [
  {
    id: 'LAB-1Y-TRANSPORT', horizon: '1y', domain: 'Transport & EVs',
    title: 'Personal 2-wheelers/EVs remain essential in Lucknow/Tier-2 corridors while urban ride-hailing & Metro electrify fastest',
    detail: '2027 India sees surging EV 2W/3W share and Metro ridership, while personal vehicle ownership remains vital outside dense transit trunks.',
    deepAnalysis: [
      'Vehicle verdict for 2027: YES, personal/shared transport remains mandatory daily outside core Metro stations. Fleet electrification & highway ADAS grow faster than true full-self-driving in Indian mixed traffic.',
    ],
    regions: ['India', 'Lucknow / UP', 'Global'],
    targetWindow: '2027',
    factors: { science: 89, ml: 87, astronomy: 50, astrology: 58 },
    expBoostPct: 6,
    status: 'open',
    driver: 'EV battery cost decline + Indian urban transit adoption curve.',
    sources: [{ label: 'Google Search: India EV & Metro Growth 2027', url: 'https://www.google.com/search?q=India+EV+metro+transport+growth+2027' }],
  },
  {
    id: 'LAB-50Y-TRANSPORT', horizon: '50y', domain: 'Transport & Vehicles',
    title: 'Private steering-wheel car ownership drops >70% in major cities; autonomous pods, bullet rail & eVTOL air taxis dominate',
    detail: 'Verdict: Personal vehicle ownership becomes OPTIONAL/RARE in cities — retained mainly for rural ops, heavy trades & recreation.',
    deepAnalysis: [
      'Shared autonomous EV fleets + high-speed rail corridors make owning an idle parked car financially irrational for urban households by the 2050s–2070s.',
    ],
    regions: ['Global', 'India', 'East Asia', 'Europe', 'USA'],
    targetWindow: '2035–2076',
    factors: { science: 86, ml: 84, astronomy: 48, astrology: 56 },
    expBoostPct: 12,
    status: 'open',
    driver: 'Autonomy software maturity + 95%-parked utilization economics.',
    sources: [{ label: 'Google Search: Peak Car Ownership Autonomous Fleet', url: 'https://www.google.com/search?q=autonomous+fleets+peak+car+ownership+2050' }],
  },
  {
    id: 'LAB-50Y-INDUSTRIES', horizon: '50y', domain: 'Industries & Food',
    title: 'Dark-factory robotics, precision fermentation food & AI-curated healthcare remake manufacturing, farming & hospitals',
    detail: 'Industrial employment shifts steeply from manual assembly & call centers to robotics supervision, healthcare & creative ops.',
    deepAnalysis: [
      'Nearly every physical industry undergoes simultaneous decarbonization + automation over the next 50 years, raising baseline material wealth while demanding retraining & strong social safety nets.',
    ],
    regions: ['Global', 'India', 'Lucknow / UP'],
    targetWindow: '2030–2076',
    factors: { science: 88, ml: 85, astronomy: 46, astrology: 60 },
    expBoostPct: 14,
    status: 'open',
    driver: 'Humanoid dexterity + biotech + solar industrial heat.',
  },
  {
    id: 'LAB-100Y-VEHICLES', horizon: '100y', domain: 'Transport & Cities',
    title: 'Surface urban cars vanish inside walkable parks connected by silent underground maglev; pressurized rovers serve Moon/Mars',
    detail: 'Verdict: Daily personal cars are NOT required on Earth cities; rugged pressurized vehicles ARE mandatory off-world.',
    deepAnalysis: [
      'Moving transit below ground via automated maglev/pods reclaims huge swaths of hot urban asphalt in cities like Lucknow and Delhi for green shade, water recharge, and housing.',
    ],
    regions: ['Earth Cities', 'Moon', 'Mars'],
    targetWindow: '2076–2126',
    factors: { science: 82, ml: 76, astronomy: 72, astrology: 58 },
    expBoostPct: 15,
    status: 'open',
    driver: 'Urban land economics + tunneling + off-world habitat logistics.',
  },
  {
    id: 'LAB-500Y-INDUSTRY', horizon: '500y', domain: 'Industries & Orbital',
    title: 'Heavy mining, smelting & mega-compute migrate into Asteroid Belt & Cislunar space; Earth specializes in bio-ecology & culture',
    detail: 'Orbital tether transport & fusion cargo liners decouple industrial expansion from Earth’s biosphere.',
    deepAnalysis: [
      'Space manufacturing eliminates pollution from Earth while tapping millions of times more solar power and mineral wealth across asteroids.',
    ],
    regions: ['Cislunar', 'Asteroid Belt', 'Earth'],
    targetWindow: '2150–2526 CE',
    factors: { science: 80, ml: 68, astronomy: 86, astrology: 58 },
    expBoostPct: 22,
    status: 'open',
    driver: 'Asteroid metallurgy economics + fusion freighters.',
  },
  {
    id: 'LAB-1000Y-WORK', horizon: '1000y', domain: 'Society, Food & Work',
    title: 'Post-scarcity fusion energy + synthetic food bioreactors eliminate famine & manual commuting',
    detail: 'Transport shifts from daily survival commutes to cultural exploration, scientific missions & interplanetary migration.',
    deepAnalysis: [
      'With near-zero-cost clean watts and closed-loop molecular recycling, basic survival industries consume tiny fractions of civilizational effort.',
    ],
    regions: ['Solar System'],
    targetWindow: '2400–3026 CE',
    factors: { science: 72, ml: 60, astronomy: 68, astrology: 62 },
    expBoostPct: 20,
    status: 'open',
    driver: 'Fusion abundance + automated food/housing synthesis.',
  },
  {
    id: 'LAB-5000Y-TRANSPORT', horizon: '5000y', domain: 'Transport & Telepresence',
    title: 'Vehicle Verdict 5,000y: Light-speed telepresence replaces Earth commuting; starships & pods serve only heavy mass & new stars',
    detail: 'Instead of flying bodies every morning, neural/robotic relays move human attention at speed c across habitats.',
    deepAnalysis: [
      'Over 5,000 years, engineering separates "moving atoms" (expensive, governed by rockets & fusion sails) from "moving minds/presence" (practically instant at light speed inside a solar system).',
      'Therefore personal cars vanish completely, while industrial mining bots, planetary pods, and multi-century star-arks remain essential for expanding life.',
    ],
    regions: ['Solar System', 'Local Interstellar (<250 ly)'],
    targetWindow: '3000–7026 CE',
    factors: { science: 62, ml: 48, astronomy: 78, astrology: 56 },
    expBoostPct: 30,
    status: 'open',
    driver: 'Relativistic energy physics vs speed-of-light telepresence.',
  },
];
