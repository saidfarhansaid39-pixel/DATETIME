/**
 * Simplified lunar ephemeris (Meeus low-precision series) for moonrise, moonset,
 * and upper transit in UTC. Accurate to roughly 10-15 minutes.
 */

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const MOON_ZENITH = 90.125; // refraction + lunar semi-diameter

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function norm180(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

export interface MoonTimesUTC {
  moonrise: Date | null;
  moonset: Date | null;
  upperTransit: Date;
}

export function calculateMoonTimesUTC(lat: number, lng: number, date: Date): MoonTimesUTC {
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const d = midnight / 86400000 + 2440587.5 - 2451545.0;

  const lambda = norm360(218.316 + 13.176396 * d) * RAD;
  const F = norm360(93.272 + 13.22935 * d) * RAD;
  const beta = 5.128 * Math.sin(F);
  const eps = 23.4393 * RAD;
  const betaR = beta * RAD;

  const sinDec = Math.sin(eps) * Math.sin(lambda) * Math.cos(betaR) + Math.cos(eps) * Math.sin(betaR);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const ra = norm360(
    Math.atan2(Math.sin(lambda) * Math.cos(eps) - Math.tan(betaR) * Math.sin(eps), Math.cos(lambda)) * DEG
  );

  const gmst = norm360(280.46061837 + 360.98564736629 * d);
  const transitMinutes = norm180(ra - (gmst + lng)) * 4;
  const upperTransit = new Date(midnight + transitMinutes * 60000);

  const latR = lat * RAD;
  const cosHA =
    (Math.cos(MOON_ZENITH * RAD) - Math.sin(latR) * Math.sin(dec)) /
    (Math.cos(latR) * Math.cos(dec));

  if (cosHA < -1 || cosHA > 1) {
    return { moonrise: null, moonset: null, upperTransit };
  }

  const haMinutes = Math.acos(cosHA) * DEG * 4;
  const riseMs = midnight + (transitMinutes - haMinutes) * 60000;
  const setMs = midnight + (transitMinutes + haMinutes) * 60000;
  const dayEnd = midnight + 86400000;

  return {
    moonrise: riseMs >= midnight && riseMs < dayEnd ? new Date(riseMs) : null,
    moonset: setMs >= midnight && setMs < dayEnd ? new Date(setMs) : null,
    upperTransit,
  };
}
