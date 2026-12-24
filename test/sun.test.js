import test from 'node:test';
import assert from 'node:assert/strict';
import { sun, toward, stone, midnight, rim, SPEED, shine, clock, LAT, LON, D } from '../src/sun.js';
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} ${a} is not within ${e} of ${b}`), at = (s) => Date.parse(s);

test('the sundial runs 16 and a half minutes fast in early November and 14 slow in mid February', () => { near(sun(at('2026-11-03T06:00Z')).eot, 16.43, 0.1); near(sun(at('2026-02-11T06:00Z')).eot, -14.24, 0.1); });
test('it agrees with an even clock four times a year', () => { let n = 0, was = 0; for (let d = 0; d < 365; d++) { const v = Math.sign(sun(at('2026-01-01T06:00Z') + d * 864e5).eot); if (was && v !== was) n++; was = v; } assert.equal(n, 4); });
test('the sun stands furthest north and south at the solstices', () => { near(sun(at('2026-06-21T08:25Z')).dec, 23.436, 0.01); near(sun(at('2026-12-21T20:50Z')).dec, -23.436, 0.01); near(sun(at('2026-03-20T14:46Z')).dec, 0, 0.02); });
test('worked example from Meeus, chapter 25: 13 October 1992', () => near(sun(at('1992-10-13T00:00Z')).dec, -7.785, 0.01));
test('at noon by the sun it is due south and as high as it gets', () => { let best = null; for (let m = 0; m < 1440; m++) { const s = sun(midnight(at('2026-12-25T06:00Z')) + m * 60000); if (!best || s.alt > best.alt) best = s; } near(best.h, 0, 0.3); near(best.alt, 90 - LAT + best.dec, 0.01); const v = toward({ dec: best.dec, h: 0 }); near(v[0], 0, 1e-9); assert.ok(v[2] < 0 && v[1] > 0); });
test('it rises in the east', () => { const v = toward({ dec: 0, h: -89 }); assert.ok(v[0] > 0.99 && v[1] > 0); near(Math.hypot(...v), 1, 1e-12); });
test('height from the angles and from the direction agree', () => { for (let k = 0; k < 40; k++) { const s = sun(at('2026-01-05T01:00Z') + k * 8.3e8); near(Math.asin(toward(s)[1]) / D, s.alt, 1e-9); } });
test('without the wobble, stone time is 26 minutes 42 seconds behind Indian time', () => { const ms = at('2026-08-14T05:00Z'), s = sun(ms), ist = (ms + 19800000) / 1000 % 86400; near(ist - stone(s) + s.eot * 60, (82.5 - LON) * 240, 0.01); near((82.5 - LON) * 240, 26 * 60 + 42, 0.5); });
test('the shadow moves about a millimetre a second', () => near(SPEED, 1.09, 0.01));
test('the rim of the shadow is about two minutes long, all year', () => { for (let d = 0; d < 365; d++) { const r = rim(sun(at('2026-01-01T06:00Z') + d * 864e5)); assert.ok(r > 125 && r < 145, `${r}`); } });
test('half the sun shows when the edge crosses its middle', () => { assert.equal(shine(0), 0.5); assert.equal(shine(-1), 0); assert.equal(shine(1), 1); near(shine(0.3) + shine(-0.3), 1, 1e-12); });
test('clocks read as clocks', () => { assert.equal(clock(3661), '01:01:01'); assert.equal(clock(-1), '23:59:59'); assert.equal(clock(86400), '00:00:00'); });
