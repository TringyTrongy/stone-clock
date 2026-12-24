/** Where the sun is, and what a sundial in Jaipur makes of it. Low-precision formulas from Meeus, good to a few seconds of time. */
export const LAT = 26.9247, LON = 75.8244, R = 15, D = Math.PI / 180;
const wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
/** ms: a moment in UTC. dec: how far the sun is north of the equator. eot: minutes a sundial runs ahead of an even clock. h: hour angle in degrees, 0 at noon by the sun. */
export function sun(ms, lon = LON, lat = LAT) {
  const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525, L = 280.46646 + 36000.76983 * T + 0.0003032 * T * T, M = 357.52911 + 35999.05029 * T, C = (1.914602 - 0.004817 * T) * Math.sin(M * D) + 0.019993 * Math.sin(2 * M * D) + 0.000289 * Math.sin(3 * M * D), om = 125.04 - 1934.136 * T;
  const lam = L + C - 0.00569 - 0.00478 * Math.sin(om * D), eps = 23.439291 - 0.0130042 * T + 0.00256 * Math.cos(om * D), dec = Math.asin(Math.sin(eps * D) * Math.sin(lam * D)) / D, ra = Math.atan2(Math.cos(eps * D) * Math.sin(lam * D), Math.cos(lam * D)) / D;
  const eot = 4 * wrap(L - 0.0057183 - ra - 0.00478 * Math.sin(om * D) * Math.cos(eps * D)), utc = (ms / 60000) % 1440, h = wrap((utc + eot + 4 * lon) / 4 - 180), e = 0.016708634 - 0.000042037 * T, far = (1 - e * e) / (1 + e * Math.cos((M + C) * D));
  return { dec, eot, h, alt: Math.asin(Math.sin(lat * D) * Math.sin(dec * D) + Math.cos(lat * D) * Math.cos(dec * D) * Math.cos(h * D)) / D, half: 0.26656 / far };
}
/** Direction to the sun: x east, y up, z north. */
export function toward({ dec, h }, lat = LAT) { const cd = Math.cos(dec * D), ch = Math.cos(h * D), sd = Math.sin(dec * D), sl = Math.sin(lat * D), cl = Math.cos(lat * D); return [-cd * Math.sin(h * D), sl * sd + cl * cd * ch, cl * sd - sl * cd * ch]; }
/** Seconds since midnight by the stone. */
export const stone = (s) => ((s.h / 15 + 12) * 3600 + 86400) % 86400;
/** Midnight in India, in UTC ms, of the Indian day that holds ms. */
export const midnight = (ms) => Math.floor((ms + 19800000) / 86400000) * 86400000 - 19800000;
/** Seconds the sun's disc takes to cross the edge: how long the shadow's rim is, in time. */
export const rim = (s) => 2 * s.half / Math.cos(s.dec * D) * 240;
/** Millimetres the shadow moves along the scale each second. */
export const SPEED = R * 1000 * 15 / 3600 * D;
/** Share of the sun still showing when the edge is x half-widths past its middle, from 0 (hidden) to 1. */
export const shine = (x) => (x <= -1 ? 0 : x >= 1 ? 1 : 0.5 + (x * Math.sqrt(1 - x * x) + Math.asin(x)) / Math.PI);
export const clock = (s, sec = true) => { const t = Math.floor(((s % 86400) + 86400) % 86400), p = (n) => String(n).padStart(2, '0'); return `${p(Math.floor(t / 3600))}:${p(Math.floor(t / 60) % 60)}${sec ? `:${p(t % 60)}` : ''}`; };
