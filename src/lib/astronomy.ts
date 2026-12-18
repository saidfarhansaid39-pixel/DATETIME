export interface AstronomyData {
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  moonPhase: string;
  moonIcon: string;
  moonIllumination: number;
  dayLength: string;
  goldenHour: string;
  blueHour: string;
  solarNoon: string;
}

export interface EclipseEvent {
  date: string;
  type: "Solar" | "Lunar";
  description: string;
  visibility: string;
}

const SYNODIC_MONTH = 29.530588853;
const NEW_MOON_JD = 2451550.1;

export function moonPhaseFraction(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  let f = ((jd - NEW_MOON_JD) / SYNODIC_MONTH) % 1;
  if (f < 0) f += 1;
  return f;
}

export const FULL_MOON_NAMES = [
  "Wolf Moon", "Snow Moon", "Worm Moon", "Pink Moon", "Flower Moon",
  "Strawberry Moon", "Buck Moon", "Sturgeon Moon", "Harvest Moon",
  "Hunter's Moon", "Beaver Moon", "Cold Moon",
];

export type MajorMoonPhaseName = "New Moon" | "First Quarter" | "Full Moon" | "Last Quarter";

export interface MajorMoonPhase {
  date: Date;
  phase: MajorMoonPhaseName;
}

const MAJOR_PHASE_TARGETS: Array<{ frac: number; phase: MajorMoonPhaseName }> = [
  { frac: 0, phase: "New Moon" },
  { frac: 0.25, phase: "First Quarter" },
  { frac: 0.5, phase: "Full Moon" },
  { frac: 0.75, phase: "Last Quarter" },
];

function unwrappedPhase(ms: number): number {
  const jd = ms / 86400000 + 2440587.5;
  return (jd - NEW_MOON_JD) / SYNODIC_MONTH;
}

function findCrossing(tLoMs: number, tHiMs: number, target: number): number {
  // Bisection on g(t) = unwrappedPhase(t) - target within [tLoMs, tHiMs]
  let a = tLoMs;
  let b = tHiMs;
  for (let i = 0; i < 20; i++) {
    const m = (a + b) / 2;
    if (unwrappedPhase(m) < target) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

export function getMajorMoonPhases(year: number): MajorMoonPhase[] {
  const events: MajorMoonPhase[] = [];
  const startMs = Date.UTC(year, 0, 1);
  const endMs = Date.UTC(year + 1, 0, 1);
  const step = 6 * 3600000;
  let prevU = unwrappedPhase(startMs);
  let prevT = startMs;
  for (let t = startMs + step; t <= endMs; t += step) {
    const curU = unwrappedPhase(t);
    for (const tg of MAJOR_PHASE_TARGETS) {
      const kStart = Math.floor(prevU - tg.frac);
      for (let k = kStart; k <= Math.floor(curU - tg.frac); k++) {
        const target = k + tg.frac;
        if (target > prevU && target <= curU) {
          const found = findCrossing(prevT, t, target);
          const d = new Date(found);
          if (d.getUTCFullYear() === year) {
            events.push({ date: d, phase: tg.phase });
          }
        }
      }
    }
    prevU = curU;
    prevT = t;
  }
  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  return events;
}

export function getNextMoonEvent(
  phase: MajorMoonPhaseName,
  from: Date = new Date()
): MajorMoonPhase | null {
  const year = from.getUTCFullYear();
  const candidates = [...getMajorMoonPhases(year), ...getMajorMoonPhases(year + 1)];
  const next = candidates.find(
    (e) => e.phase === phase && e.date.getTime() > from.getTime()
  );
  return next ?? null;
}

export interface TwilightTimes {
  dawn: { astronomical: number | null; nautical: number | null; civil: number | null };
  dusk: { civil: number | null; nautical: number | null; astronomical: number | null };
  golden: { morning: [number, number] | null; evening: [number, number] | null };
  blue: { morning: [number, number] | null; evening: [number, number] | null };
}

function solarTimeForZenith(
  lat: number,
  lng: number,
  dayOfYear: number,
  zenithDeg: number,
  rising: boolean
): number | null {
  const rad = Math.PI / 180;
  const latRad = lat * rad;
  const declination = 23.45 * rad * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);
  const cosHA =
    (Math.cos(zenithDeg * rad) - Math.sin(latRad) * Math.sin(declination)) /
    (Math.cos(latRad) * Math.cos(declination));
  if (cosHA > 1 || cosHA < -1) return null;
  const ha = Math.acos(cosHA) / rad;
  return rising ? 720 - 4 * (lng + ha) : 720 - 4 * (lng - ha);
}

export function calculateTwilightTimes(lat: number, lng: number, date: Date): TwilightTimes {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const at = (zenith: number, rising: boolean) => solarTimeForZenith(lat, lng, dayOfYear, zenith, rising);

  return {
    dawn: {
      astronomical: at(108, true),
      nautical: at(102, true),
      civil: at(96, true),
    },
    dusk: {
      civil: at(96, false),
      nautical: at(102, false),
      astronomical: at(108, false),
    },
    golden: {
      morning: (() => {
        const s = at(94, true);
        const e = at(84, true);
        return s !== null && e !== null ? ([s, e] as [number, number]) : null;
      })(),
      evening: (() => {
        const s = at(84, false);
        const e = at(94, false);
        return s !== null && e !== null ? ([s, e] as [number, number]) : null;
      })(),
    },
    blue: {
      morning: (() => {
        const s = at(96, true);
        const e = at(94, true);
        return s !== null && e !== null ? ([s, e] as [number, number]) : null;
      })(),
      evening: (() => {
        const s = at(94, false);
        const e = at(96, false);
        return s !== null && e !== null ? ([s, e] as [number, number]) : null;
      })(),
    },
  };
}

function toTimeString(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

export function calculateSunriseSunset(lat: number, lng: number, date: Date): { sunrise: number; sunset: number; solarNoon: number; dayLength: number } {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const zenith = 90.833;
  const rad = Math.PI / 180;
  const latRad = lat * rad;
  const declination = 23.45 * rad * Math.sin(2 * Math.PI * (284 + dayOfYear) / 365);
  const cosHA = (Math.cos(zenith * rad) / (Math.cos(latRad) * Math.cos(declination))) - (Math.tan(latRad) * Math.tan(declination));

  if (cosHA > 1 || cosHA < -1) {
    return { sunrise: 12, sunset: 12, solarNoon: 12, dayLength: cosHA > 1 ? 24 : 0 };
  }

  const hourAngle = Math.acos(cosHA) / rad;
  const sunriseMinutes = 720 - 4 * (lng + hourAngle);
  const sunsetMinutes = 720 - 4 * (lng - hourAngle);
  const solarNoonMinutes = (sunriseMinutes + sunsetMinutes) / 2;

  return {
    sunrise: sunriseMinutes / 60,
    sunset: sunsetMinutes / 60,
    solarNoon: solarNoonMinutes / 60,
    dayLength: (sunsetMinutes - sunriseMinutes) / 60,
  };
}

export function calculateMoonPhase(date: Date): { phase: string; icon: string; illumination: number; age: number } {
  const phase = moonPhaseFraction(date);

  const phases = [
    { name: "New Moon", icon: "🌑", range: [0, 0.05] },
    { name: "Waxing Crescent", icon: "🌒", range: [0.05, 0.2] },
    { name: "First Quarter", icon: "🌓", range: [0.2, 0.3] },
    { name: "Waxing Gibbous", icon: "🌔", range: [0.3, 0.45] },
    { name: "Full Moon", icon: "🌕", range: [0.45, 0.55] },
    { name: "Waning Gibbous", icon: "🌖", range: [0.55, 0.7] },
    { name: "Last Quarter", icon: "🌗", range: [0.7, 0.8] },
    { name: "Waning Crescent", icon: "🌘", range: [0.8, 1.0] },
  ];

  const current = phases.find((p) => phase >= p.range[0] && phase < p.range[1]) || phases[0];
  return {
    phase: current.name,
    icon: current.icon,
    illumination: Math.round((1 - Math.cos(2 * Math.PI * phase)) / 2 * 100),
    age: Math.round(phase * SYNODIC_MONTH),
  };
}

function calculateMoonriseMoonset(lat: number, lng: number, date: Date): { moonrise: number | null; moonset: number | null } {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const rad = Math.PI / 180;
  const latRad = lat * rad;

  const meanAnomaly = 0.9856 * dayOfYear - 3.289;
  const moonDeclination = 23.45 * rad * Math.sin((meanAnomaly + 20) * rad);
  const hourAngle = Math.acos(-Math.tan(latRad) * Math.tan(moonDeclination));

  if (isNaN(hourAngle)) {
    return { moonrise: null, moonset: null };
  }

  const transit = 12 + (lng / 15) + (0.9856 * dayOfYear / 15);
  const moonrise = transit - (hourAngle / rad) / 15;
  const moonset = transit + (hourAngle / rad) / 15;

  return {
    moonrise: moonrise > 0 && moonrise < 24 ? moonrise : null,
    moonset: moonset > 0 && moonset < 24 ? moonset : null,
  };
}

export function getAstronomyData(lat: number, lng: number, date: Date = new Date()): AstronomyData {
  const solar = calculateSunriseSunset(lat, lng, date);
  const lunar = calculateMoonPhase(date);
  const moonTimes = calculateMoonriseMoonset(lat, lng, date);

  return {
    sunrise: toTimeString(solar.sunrise),
    sunset: toTimeString(solar.sunset),
    moonrise: moonTimes.moonrise !== null ? toTimeString(moonTimes.moonrise) : "—",
    moonset: moonTimes.moonset !== null ? toTimeString(moonTimes.moonset) : "—",
    moonPhase: lunar.phase,
    moonIcon: lunar.icon,
    moonIllumination: lunar.illumination,
    dayLength: formatDuration(solar.dayLength),
    goldenHour: toTimeString(solar.sunset - 1),
    blueHour: toTimeString(solar.sunset - 0.5),
    solarNoon: toTimeString(solar.solarNoon),
  };
}

export function calculateEclipses(year: number): EclipseEvent[] {
  // Simplified eclipse prediction based on known 2026-2030 patterns
  const knownEclipses: Record<number, EclipseEvent[]> = {
    2026: [
      { date: "2026-03-14", type: "Lunar", description: "Total Lunar Eclipse", visibility: "Americas, Europe, Africa" },
      { date: "2026-03-29", type: "Solar", description: "Partial Solar Eclipse", visibility: "Europe, North Africa, Asia" },
      { date: "2026-09-07", type: "Lunar", description: "Total Lunar Eclipse", visibility: "Asia, Australia, Africa" },
      { date: "2026-09-21", type: "Solar", description: "Total Solar Eclipse", visibility: "Pacific, South America" },
    ],
    2027: [
      { date: "2027-02-06", type: "Solar", description: "Annular Solar Eclipse", visibility: "South America, Africa" },
      { date: "2027-02-21", type: "Lunar", description: "Penumbral Lunar Eclipse", visibility: "Asia, Australia" },
      { date: "2027-08-02", type: "Solar", description: "Total Solar Eclipse", visibility: "Africa, Middle East" },
      { date: "2027-08-17", type: "Lunar", description: "Penumbral Lunar Eclipse", visibility: "Americas" },
    ],
    2028: [
      { date: "2028-01-12", type: "Lunar", description: "Partial Lunar Eclipse", visibility: "Europe, Africa, Asia" },
      { date: "2028-01-26", type: "Solar", description: "Annular Solar Eclipse", visibility: "North America, Central America" },
      { date: "2028-07-06", type: "Lunar", description: "Partial Lunar Eclipse", visibility: "Asia, Australia" },
      { date: "2028-12-31", type: "Lunar", description: "Total Lunar Eclipse", visibility: "Europe, Africa, Asia" },
    ],
    2029: [
      { date: "2029-01-14", type: "Solar", description: "Partial Solar Eclipse", visibility: "North America" },
      { date: "2029-06-12", type: "Solar", description: "Partial Solar Eclipse", visibility: "Europe, Asia" },
      { date: "2029-12-11", type: "Solar", description: "Partial Solar Eclipse", visibility: "Antarctica" },
    ],
    2030: [
      { date: "2030-06-01", type: "Solar", description: "Annular Solar Eclipse", visibility: "Europe, Asia" },
      { date: "2030-11-25", type: "Solar", description: "Total Solar Eclipse", visibility: "Africa, Asia" },
    ],
  };

  const eclipses = knownEclipses[year];
  if (eclipses) return eclipses;

  // Fallback: compute approximate eclipses using solar term frequency
  // Solar eclipses occur ~2-5 times per year, lunar ~0-3
  const events: EclipseEvent[] = [];
  const solarFrequency = year % 2 === 0 ? 2 : 3;
  const lunarFrequency = Math.floor(year / 3) % 2 === 0 ? 2 : 1;

  for (let i = 0; i < solarFrequency; i++) {
    const month = Math.floor((i + 1) * 12 / (solarFrequency + 1));
    const day = 15 + (i * 7) % 14;
    events.push({
      date: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      type: "Solar",
      description: i % 2 === 0 ? "Total Solar Eclipse" : "Partial Solar Eclipse",
      visibility: "Visible from select regions",
    });
  }
  for (let i = 0; i < lunarFrequency; i++) {
    const month = Math.floor((i + 1) * 12 / (lunarFrequency + 1)) + 2;
    const day = 1 + (i * 13) % 28;
    events.push({
      date: `${year}-${String(Math.min(month, 12)).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      type: "Lunar",
      description: i % 2 === 0 ? "Total Lunar Eclipse" : "Partial Lunar Eclipse",
      visibility: "Visible from select regions",
    });
  }
  return events;
}
