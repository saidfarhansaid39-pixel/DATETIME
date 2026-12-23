/**
 * NOAA solar position calculations.
 * Returns geographic altitude/azimuth (degrees) and UTC sun rise/set instants,
 * accurate to roughly a minute for dates between 1900 and 2100.
 */

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const ZENITH = 90.833; // apparent sunrise/sunset including refraction and solar radius

function normalize360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function julianDay(ms: number): number {
  return ms / 86400000 + 2440587.5;
}

interface SolarTerms {
  declination: number; // degrees
  equationOfTime: number; // minutes
}

function solarTerms(ms: number): SolarTerms {
  const T = (julianDay(ms) - 2451545.0) / 36525;
  const L0 = normalize360(280.46646 + T * (36000.76983 + T * 0.0003032));
  const M = normalize360(357.52911 + T * (35999.05029 - 0.0001537 * T));
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * RAD;
  const C =
    Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * Mr) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * RAD);
  const eps0 =
    23 +
    (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(omega * RAD);
  const declination = Math.asin(Math.sin(eps * RAD) * Math.sin(lambda * RAD)) * DEG;
  const y = Math.tan((eps / 2) * RAD) ** 2;
  const L0r = L0 * RAD;
  const equationOfTime =
    4 *
    DEG *
    (y * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * y * y * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr));
  return { declination, equationOfTime };
}

export interface SolarPosition {
  altitude: number; // degrees above the horizon
  azimuth: number; // degrees clockwise from true north
}

export function calculateSolarPosition(lat: number, lng: number, date: Date): SolarPosition {
  const { declination, equationOfTime } = solarTerms(date.getTime());
  const dayStartUtcMs = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const utcMinutes = (date.getTime() - dayStartUtcMs) / 60000;
  const rawSolarTime = utcMinutes + equationOfTime + 4 * lng;
  const trueSolarTime = ((rawSolarTime % 1440) + 1440) % 1440;
  const ha = trueSolarTime / 4 - 180;
  const latR = lat * RAD;
  const decR = declination * RAD;
  const haR = ha * RAD;

  const sinAlt = Math.sin(latR) * Math.sin(decR) + Math.cos(latR) * Math.cos(decR) * Math.cos(haR);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * DEG;
  const cosAlt = Math.cos(altitude * RAD);
  let azimuth = 180;
  if (Math.abs(cosAlt) > 1e-9) {
    const cosAz =
      (Math.sin(decR) * Math.cos(latR) - Math.cos(decR) * Math.sin(latR) * Math.cos(haR)) / cosAlt;
    azimuth = Math.acos(Math.max(-1, Math.min(1, cosAz))) * DEG;
    if (ha > 0) azimuth = 360 - azimuth;
  }
  return { altitude, azimuth };
}

/** UTC instants when the sun crosses a given zenith angle on the specified calendar day. */
export function calculateZenithCrossingsUTC(
  lat: number,
  lng: number,
  date: Date,
  zenithDeg: number
): { rising: Date | null; setting: Date | null } {
  const midday = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12, 0, 0);
  const { declination, equationOfTime } = solarTerms(midday);
  const latR = lat * RAD;
  const decR = declination * RAD;
  const cosHA =
    Math.cos(zenithDeg * RAD) / (Math.cos(latR) * Math.cos(decR)) - Math.tan(latR) * Math.tan(decR);
  if (cosHA < -1 || cosHA > 1) return { rising: null, setting: null };
  const haDeg = Math.acos(cosHA) * DEG;
  const noonMin = 720 - 4 * lng - equationOfTime;
  const midnightUtc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return {
    rising: new Date(midnightUtc + (noonMin - 4 * haDeg) * 60000),
    setting: new Date(midnightUtc + (noonMin + 4 * haDeg) * 60000),
  };
}

export interface PreciseTwilightTimes {
  dawn: { astronomical: Date | null; nautical: Date | null; civil: Date | null };
  dusk: { civil: Date | null; nautical: Date | null; astronomical: Date | null };
  golden: { morning: [Date, Date] | null; evening: [Date, Date] | null };
  blue: { morning: [Date, Date] | null; evening: [Date, Date] | null };
}

export function calculateTwilightTimesUTC(lat: number, lng: number, date: Date): PreciseTwilightTimes {
  const at = (zenith: number) => calculateZenithCrossingsUTC(lat, lng, date, zenith);
  const astro = at(108);
  const naut = at(102);
  const civil = at(96);
  const golden = at(94);
  const goldenEnd = at(84);
  return {
    dawn: { astronomical: astro.rising, nautical: naut.rising, civil: civil.rising },
    dusk: { civil: civil.setting, nautical: naut.setting, astronomical: astro.setting },
    golden: {
      morning: golden.rising && goldenEnd.rising ? [golden.rising, goldenEnd.rising] : null,
      evening: goldenEnd.setting && golden.setting ? [goldenEnd.setting, golden.setting] : null,
    },
    blue: {
      morning: civil.rising && golden.rising ? [civil.rising, golden.rising] : null,
      evening: golden.setting && civil.setting ? [golden.setting, civil.setting] : null,
    },
  };
}

export interface PreciseSunTimes {
  sunrise: Date | null;
  sunset: Date | null;
  solarNoon: Date;
  dayLengthHours: number;
  maxAltitude: number;
  sunriseAzimuth: number | null;
  sunsetAzimuth: number | null;
}

export function calculateSunTimesUTC(lat: number, lng: number, date: Date): PreciseSunTimes {
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12, 0, 0);
  const { declination, equationOfTime } = solarTerms(dayStart);
  const latR = lat * RAD;
  const decR = declination * RAD;
  const cosHA =
    Math.cos(ZENITH * RAD) / (Math.cos(latR) * Math.cos(decR)) - Math.tan(latR) * Math.tan(decR);
  const solarNoonMinutes = 720 - 4 * lng - equationOfTime;
  const midnightUtc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const solarNoon = new Date(midnightUtc + solarNoonMinutes * 60000);
  const maxAltitude = 90 - Math.abs(lat - declination);

  // cosHA < -1 => the sun stays above the horizon all day (polar day).
  // cosHA > 1 => the sun never rises (polar night).
  if (cosHA < -1) {
    return { sunrise: null, sunset: null, solarNoon, dayLengthHours: 24, maxAltitude, sunriseAzimuth: null, sunsetAzimuth: null };
  }
  if (cosHA > 1) {
    return { sunrise: null, sunset: null, solarNoon, dayLengthHours: 0, maxAltitude, sunriseAzimuth: null, sunsetAzimuth: null };
  }

  const haDeg = Math.acos(cosHA) * DEG;
  const sunrise = new Date(midnightUtc + (solarNoonMinutes - 4 * haDeg) * 60000);
  const sunset = new Date(midnightUtc + (solarNoonMinutes + 4 * haDeg) * 60000);

  const sunrisePos = calculateSolarPosition(lat, lng, sunrise);
  const sunsetPos = calculateSolarPosition(lat, lng, sunset);

  return {
    sunrise,
    sunset,
    solarNoon,
    dayLengthHours: (8 * haDeg) / 60,
    maxAltitude,
    sunriseAzimuth: sunrisePos.azimuth,
    sunsetAzimuth: sunsetPos.azimuth,
  };
}
