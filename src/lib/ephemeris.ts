import * as Astronomy from 'astronomy-engine';

export interface CityLocation {
  id: string;
  label: string;
  country: string;
  lat: number;
  lon: number;
  timeZone: string;
  utcOffsetHours: number;
}

export const CITIES: CityLocation[] = [
  { id: 'lucknow', label: 'Lucknow', country: 'India', lat: 26.8467, lon: 80.9462, timeZone: 'Asia/Kolkata', utcOffsetHours: 5.5 },
  { id: 'delhi', label: 'New Delhi', country: 'India', lat: 28.6139, lon: 77.209, timeZone: 'Asia/Kolkata', utcOffsetHours: 5.5 },
  { id: 'mumbai', label: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata', utcOffsetHours: 5.5 },
  { id: 'bengaluru', label: 'Bengaluru', country: 'India', lat: 12.9716, lon: 77.5946, timeZone: 'Asia/Kolkata', utcOffsetHours: 5.5 },
  { id: 'hyderabad', label: 'Hyderabad', country: 'India', lat: 17.385, lon: 78.4867, timeZone: 'Asia/Kolkata', utcOffsetHours: 5.5 },
  { id: 'london', label: 'London', country: 'UK', lat: 51.5074, lon: -0.1278, timeZone: 'Europe/London', utcOffsetHours: 0 },
  { id: 'new-york', label: 'New York', country: 'USA', lat: 40.7128, lon: -74.006, timeZone: 'America/New_York', utcOffsetHours: -5 },
  { id: 'tokyo', label: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, timeZone: 'Asia/Tokyo', utcOffsetHours: 9 },
];

export const TROPICAL_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export const VEDIC_RASHIS = [
  'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
  'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)',
] as const;

export const SIGN_SYMBOLS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const;

export const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
] as const;

export const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva',
  'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
  'Brahma', 'Indra', 'Vaidhriti',
] as const;

export const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti (Bhadra)'] as const;

export interface PlanetSnapshot {
  key: string;
  name: string;
  glyph: string;
  color: string;
  tropicalLon: number;
  tropicalSign: string;
  tropicalSignIdx: number;
  tropicalDeg: number;
  siderealLon: number;
  siderealRashi: string;
  siderealSignIdx: number;
  siderealDeg: number;
  retrograde: boolean;
  speedDegPerDay: number;
  distanceAU: number | null;
  magnitude: number | null;
}

export interface AspectEvent {
  planetA: string;
  planetB: string;
  aspectName: string;
  angle: number;
  exactAngle: number;
  orb: number;
  tone: 'harmonic' | 'dynamic' | 'focus';
  note: string;
}

export interface PanchangSnapshot {
  vara: string;
  varaRuler: string;
  paksha: 'Shukla Paksha' | 'Krishna Paksha';
  tithiNumber: number;
  tithiName: string;
  nakshatra: string;
  nakshatraPada: number;
  yoga: string;
  yogaQuality: 'Auspicious' | 'Moderate / Caution';
  karana: string;
  moonRashi: string;
  sunRashi: string;
  sunriseLocal: string;
  sunsetLocal: string;
  moonriseLocal: string;
  moonsetLocal: string;
  daylightHours: string;
  rahuKaal: string;
  abhijitMuhurta: string;
  ayanamsaDeg: number;
}

export interface EphemerisReport {
  dateIso: string;
  city: CityLocation;
  sampledAtUtc: string;
  moonPhaseAngle: number;
  moonPhaseName: string;
  moonIlluminationPct: number;
  lunarAgeDays: number;
  planets: PlanetSnapshot[];
  aspects: AspectEvent[];
  panchang: PanchangSnapshot;
  skyRhythmScore: number; // 0-100 composite calm/clarity index
}

const PLANET_META: Array<{ body: Astronomy.Body; key: string; name: string; glyph: string; color: string }> = [
  { body: Astronomy.Body.Sun, key: 'sun', name: 'Sun', glyph: '☉', color: '#f0c973' },
  { body: Astronomy.Body.Moon, key: 'moon', name: 'Moon', glyph: '☽', color: '#e2e8f0' },
  { body: Astronomy.Body.Mercury, key: 'mercury', name: 'Mercury', glyph: '☿', color: '#94c5f8' },
  { body: Astronomy.Body.Venus, key: 'venus', name: 'Venus', glyph: '♀', color: '#f4b5a4' },
  { body: Astronomy.Body.Mars, key: 'mars', name: 'Mars', glyph: '♂', color: '#e06d53' },
  { body: Astronomy.Body.Jupiter, key: 'jupiter', name: 'Jupiter', glyph: '♃', color: '#d9a441' },
  { body: Astronomy.Body.Saturn, key: 'saturn', name: 'Saturn', glyph: '♄', color: '#b7b9a4' },
  { body: Astronomy.Body.Uranus, key: 'uranus', name: 'Uranus', glyph: '♅', color: '#58b8c9' },
  { body: Astronomy.Body.Neptune, key: 'neptune', name: 'Neptune', glyph: '♆', color: '#5c9ad6' },
  { body: Astronomy.Body.Pluto, key: 'pluto', name: 'Pluto', glyph: '♇', color: '#9aa4b2' },
];

const ASPECT_DEFS: Array<{ angle: number; name: string; orb: number; tone: 'harmonic' | 'dynamic' | 'focus'; note: string }> = [
  { angle: 0, name: 'Conjunction', orb: 4.5, tone: 'focus', note: 'Merged energies; heightened spotlight on shared themes.' },
  { angle: 30, name: 'Semi-sextile', orb: 1.6, tone: 'focus', note: 'Subtle pivot; invites quiet adjustment and strategic nuance.' },
  { angle: 60, name: 'Sextile', orb: 3.5, tone: 'harmonic', note: 'Constructive flow; supports shipping, outreach, and prototyping.' },
  { angle: 90, name: 'Square', orb: 4.0, tone: 'dynamic', note: 'Friction and pressure; demands discipline, pruning, and testing.' },
  { angle: 120, name: 'Trine', orb: 4.2, tone: 'harmonic', note: 'Smooth momentum; favorable for alignment and creative synthesis.' },
  { angle: 180, name: 'Opposition', orb: 4.5, tone: 'dynamic', note: 'Polarity and balance; surface trade-offs before committing.' },
];

const INAUSPICIOUS_YOGAS = new Set([
  'Vishkambha', 'Atiganda', 'Shula', 'Ganda', 'Vyaghata', 'Vajra', 'Vyatipata', 'Parigha', 'Vaidhriti',
]);

// Rahu Kaal 8-part daylight slot index (0-indexed from sunrise) by weekday (0=Sun..6=Sat)
const RAHU_KAAL_SLOT: Record<number, number> = {
  0: 7, // Sun: 8th slot
  1: 1, // Mon: 2nd slot
  2: 6, // Tue: 7th slot
  3: 4, // Wed: 5th slot
  4: 5, // Thu: 6th slot
  5: 3, // Fri: 4th slot
  6: 2, // Sat: 3rd slot
};

const VARA_NAMES = ['Sunday (Ravivaar)', 'Monday (Somvaar)', 'Tuesday (Mangalvaar)', 'Wednesday (Budhvaar)', 'Thursday (Guruvaar)', 'Friday (Shukravaar)', 'Saturday (Shanivaar)'];
const VARA_RULERS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

function normalize360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function approxLahiriAyanamsa(date: Date): number {
  // High-accuracy linear Lahiri (Chitrapaksha) approximation anchored at J2000 (23.8571°)
  const daysSinceJ2000 = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
  const years = daysSinceJ2000 / 365.2425;
  return 23.8571 + years * (50.290966 / 3600);
}

function getGeocentricLon(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Sun) {
    return normalize360(Astronomy.SunPosition(date).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return normalize360(Astronomy.EclipticGeoMoon(date).lon);
  }
  const vec = Astronomy.GeoVector(body, date, true);
  return normalize360(Astronomy.Ecliptic(vec).elon);
}

function getMoonPhaseName(angle: number): string {
  if (angle < 22.5 || angle >= 337.5) return 'New Moon';
  if (angle < 67.5) return 'Waxing Crescent';
  if (angle < 112.5) return 'First Quarter';
  if (angle < 157.5) return 'Waxing Gibbous';
  if (angle < 202.5) return 'Full Moon';
  if (angle < 247.5) return 'Waning Gibbous';
  if (angle < 292.5) return 'Third Quarter';
  return 'Waning Crescent';
}

function getKaranaName(halfTithiIndex: number): string {
  // halfTithiIndex in 0..59
  if (halfTithiIndex === 0) return 'Kimstughna';
  if (halfTithiIndex === 57) return 'Shakuni';
  if (halfTithiIndex === 58) return 'Chatushpada';
  if (halfTithiIndex === 59) return 'Naga';
  return MOVABLE_KARANAS[(halfTithiIndex - 1) % 7];
}

function formatClock(date: Date | null, timeZone: string): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

function shortestAngleDiff(a: number, b: number): number {
  const diff = Math.abs(normalize360(a) - normalize360(b));
  return diff > 180 ? 360 - diff : diff;
}

export function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.round((deg - d) * 60);
  if (m === 60) return `${d + 1}°00'`;
  return `${d}°${String(m).padStart(2, '0')}'`;
}

export function computeEphemeris(dateIso: string, city: CityLocation): EphemerisReport {
  // Sample at 06:30 UTC (~12:00 IST) for a clean midday snapshot, sunrise anchored to local morning
  const [year, month, day] = dateIso.split('-').map(Number);
  const middayUtc = new Date(Date.UTC(year, month - 1, day, 6, 30, 0));
  const localMidnightUtc = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - city.utcOffsetHours * 3600000);
  const nextDayDate = new Date(middayUtc.getTime() + 86400000);
  const prevDayDate = new Date(middayUtc.getTime() - 86400000);

  const ayanamsa = approxLahiriAyanamsa(middayUtc);
  const observer = new Astronomy.Observer(city.lat, city.lon, 0);

  const sunriseTime = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, localMidnightUtc, 1.5);
  const sunsetTime = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, sunriseTime ? sunriseTime.date : localMidnightUtc, 1.5);
  const moonriseTime = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, localMidnightUtc, 1.5);
  const moonsetTime = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, localMidnightUtc, 1.5);

  const sunriseDate = sunriseTime ? sunriseTime.date : null;
  const sunsetDate = sunsetTime ? sunsetTime.date : null;

  // Use sunrise longitude for authentic Vedic Panchang day reading when available
  const panchangSample = sunriseDate ?? middayUtc;
  const sunLonP = getGeocentricLon(Astronomy.Body.Sun, panchangSample);
  const moonLonP = getGeocentricLon(Astronomy.Body.Moon, panchangSample);
  const siderealSunP = normalize360(sunLonP - ayanamsa);
  const siderealMoonP = normalize360(moonLonP - ayanamsa);

  const phaseAtSunrise = normalize360(moonLonP - sunLonP);
  const tithiIdx = Math.floor(phaseAtSunrise / 12); // 0..29
  const halfTithiIdx = Math.floor(phaseAtSunrise / 6); // 0..59
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(siderealMoonP / nakSpan) % 27;
  const nakPada = Math.floor((siderealMoonP % nakSpan) / (nakSpan / 4)) + 1;
  const yogaIdx = Math.floor(normalize360(siderealSunP + siderealMoonP) / nakSpan) % 27;
  const yogaName = YOGA_NAMES[yogaIdx];

  const localDayOfWeek = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();

  let daylightHours = '—';
  let rahuKaal = '—';
  let abhijitMuhurta = '—';
  if (sunriseDate && sunsetDate && sunsetDate.getTime() > sunriseDate.getTime()) {
    const durMs = sunsetDate.getTime() - sunriseDate.getTime();
    const hrs = Math.floor(durMs / 3600000);
    const mins = Math.round((durMs % 3600000) / 60000);
    daylightHours = `${hrs}h ${String(mins).padStart(2, '0')}m`;

    const slotMs = durMs / 8;
    const rSlot = RAHU_KAAL_SLOT[localDayOfWeek];
    const rStart = new Date(sunriseDate.getTime() + rSlot * slotMs);
    const rEnd = new Date(rStart.getTime() + slotMs);
    rahuKaal = `${formatClock(rStart, city.timeZone)} – ${formatClock(rEnd, city.timeZone)}`;

    const solarNoon = new Date(sunriseDate.getTime() + durMs / 2);
    const muhurtaHalf = durMs / 30; // 15 muhurtas in daylight; Abhijit is the 8th
    abhijitMuhurta = `${formatClock(new Date(solarNoon.getTime() - muhurtaHalf), city.timeZone)} – ${formatClock(new Date(solarNoon.getTime() + muhurtaHalf), city.timeZone)}`;
  }

  const planets: PlanetSnapshot[] = PLANET_META.map((meta) => {
    const lon = getGeocentricLon(meta.body, middayUtc);
    const lonPrev = getGeocentricLon(meta.body, prevDayDate);
    const lonNext = getGeocentricLon(meta.body, nextDayDate);
    let delta = lonNext - lonPrev;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const speedDegPerDay = delta / 2;
    const retrograde = meta.key !== 'sun' && meta.key !== 'moon' && speedDegPerDay < 0;

    const siderealLon = normalize360(lon - ayanamsa);
    const tropIdx = Math.floor(lon / 30) % 12;
    const sidIdx = Math.floor(siderealLon / 30) % 12;

    let distanceAU: number | null = null;
    let magnitude: number | null = null;
    try {
      const vec = Astronomy.GeoVector(meta.body, middayUtc, true);
      distanceAU = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z);
      const illum = Astronomy.Illumination(meta.body, middayUtc);
      magnitude = illum.mag;
    } catch {
      distanceAU = null;
      magnitude = null;
    }

    return {
      key: meta.key,
      name: meta.name,
      glyph: meta.glyph,
      color: meta.color,
      tropicalLon: lon,
      tropicalSign: TROPICAL_SIGNS[tropIdx],
      tropicalSignIdx: tropIdx,
      tropicalDeg: lon % 30,
      siderealLon,
      siderealRashi: VEDIC_RASHIS[sidIdx],
      siderealSignIdx: sidIdx,
      siderealDeg: siderealLon % 30,
      retrograde,
      speedDegPerDay,
      distanceAU,
      magnitude,
    };
  });

  // Compute major aspects between planets (skip outer-to-outer noise beyond orb)
  const aspects: AspectEvent[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      const diff = shortestAngleDiff(a.tropicalLon, b.tropicalLon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(diff - def.angle);
        const maxOrb = a.key === 'moon' || b.key === 'moon' ? def.orb * 0.85 : def.orb;
        if (orb <= maxOrb) {
          aspects.push({
            planetA: a.name,
            planetB: b.name,
            aspectName: def.name,
            angle: def.angle,
            exactAngle: Number(diff.toFixed(2)),
            orb: Number(orb.toFixed(2)),
            tone: def.tone,
            note: def.note,
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  const moonPhaseAngle = normalize360(Astronomy.MoonPhase(middayUtc));
  const moonIllum = Astronomy.Illumination(Astronomy.Body.Moon, middayUtc);
  const lunarAgeDays = (moonPhaseAngle / 360) * 29.53059;

  // Transparent Sky Rhythm Score: harmonic aspects + auspicious yoga - dynamic squares/oppositions
  const harmonicCount = aspects.filter((a) => a.tone === 'harmonic').length;
  const dynamicCount = aspects.filter((a) => a.tone === 'dynamic').length;
  const yogaBonus = INAUSPICIOUS_YOGAS.has(yogaName) ? -6 : 6;
  const skyRhythmScore = Math.max(25, Math.min(95, Math.round(62 + harmonicCount * 6 - dynamicCount * 5 + yogaBonus)));

  return {
    dateIso,
    city,
    sampledAtUtc: middayUtc.toISOString(),
    moonPhaseAngle,
    moonPhaseName: getMoonPhaseName(moonPhaseAngle),
    moonIlluminationPct: Math.round(moonIllum.phase_fraction * 100),
    lunarAgeDays: Number(lunarAgeDays.toFixed(1)),
    planets,
    aspects: aspects.slice(0, 10),
    panchang: {
      vara: VARA_NAMES[localDayOfWeek],
      varaRuler: VARA_RULERS[localDayOfWeek],
      paksha: tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha',
      tithiNumber: (tithiIdx % 15) + 1,
      tithiName: TITHI_NAMES[tithiIdx],
      nakshatra: NAKSHATRAS[nakIdx],
      nakshatraPada: nakPada,
      yoga: yogaName,
      yogaQuality: INAUSPICIOUS_YOGAS.has(yogaName) ? 'Moderate / Caution' : 'Auspicious',
      karana: getKaranaName(halfTithiIdx),
      moonRashi: VEDIC_RASHIS[Math.floor(siderealMoonP / 30) % 12],
      sunRashi: VEDIC_RASHIS[Math.floor(siderealSunP / 30) % 12],
      sunriseLocal: formatClock(sunriseDate, city.timeZone),
      sunsetLocal: formatClock(sunsetDate, city.timeZone),
      moonriseLocal: formatClock(moonriseTime ? moonriseTime.date : null, city.timeZone),
      moonsetLocal: formatClock(moonsetTime ? moonsetTime.date : null, city.timeZone),
      daylightHours,
      rahuKaal,
      abhijitMuhurta,
      ayanamsaDeg: Number(ayanamsa.toFixed(2)),
    },
    skyRhythmScore,
  };
}
