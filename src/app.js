import { sun, toward, stone, midnight, rim, SPEED, shine, clock, LON } from './sun.js';
import { viewer, look, place, onScale } from './view.js';

const $ = (id) => document.getElementById(id), cv = $('yard'), DAY = 86400000, calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let view = null, live = true, ms = Date.now(), turn = 0, tilt = 0, near = 0, goal = 0, pending = 0, cam = null, S = null, drew = 0, quality = 1;
const year = () => Date.UTC(new Date(Date.now() + 19800000).getUTCFullYear(), 0, 1) - 19800000, spell = (s) => { s = Math.round(Math.abs(s)); const m = Math.floor(s / 60), r = s % 60; return `${m} minute${m === 1 ? '' : 's'}${r ? ` ${r} second${r === 1 ? '' : 's'}` : ''}`; };
const digits = (el, t) => { if (el.dataset.t === t) return; el.dataset.t = t; el.replaceChildren(...[...t].map((c) => { const i = document.createElement('i'); i.textContent = c; if (c === ':') i.className = 'c'; return i; })); };

function fit() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false; const k = Math.min(devicePixelRatio || 1, 2) * quality; cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k); return true; }
function size() { if (fit()) now(); }
/** While things move on a phone, draw fewer pixels, then sharpen. */
let stand = 0, settle = 0, fast = matchMedia('(pointer: coarse)').matches; function rough() { if (!fast) return; if (quality === 1) { quality = 0.5; fit(); } clearTimeout(settle); settle = setTimeout(() => { quality = 1; fit(); now(); }, 180); }
function paint() { rough(); if (!pending) pending = requestAnimationFrame(() => { pending = 0; now(); }); }
function shot(aspect) {
  const side = S.h < 0 ? -1 : 1, e = near * near * (3 - 2 * near), tall = aspect < 1, az = (side * -7 + turn) * Math.PI / 180, el = ((tall ? 16 : 18) + tilt) * Math.PI / 180, far = tall ? 92 : 66, at = [side * 1.5, 9, 26], eye = [at[0] + Math.sin(az) * Math.cos(el) * far, at[1] + Math.sin(el) * far, at[2] - Math.cos(az) * Math.cos(el) * far];
  if (!near || Math.abs(S.h - stand) > 6) stand = S.h; const a = clamp(Math.abs(stand), 3, 86), P = onScale(side, a), high = onScale(side, a, 0), hub = [side * 1.5, P[1] + 0, P[2]], ey2 = [P[0] + (hub[0] - P[0]) * 0.32, P[1] + 3.4, P[2] - 4.6], mix = (p, q) => p.map((v, i) => v + (q[i] - v) * e);
  return look(mix(eye, ey2), mix(at, high), (tall ? 2.8 : 2.45) + ((tall ? 1.15 : 1.5) - (tall ? 2.8 : 2.45)) * e, [(tall ? 0 : -0.5) * (1 - e), (tall ? 0.74 : 0.56) * (1 - e) + (tall ? 0.42 : 0.3) * e]);
}
function now() {
  S = sun(ms); const t0 = performance.now(), up = S.alt > 0; cam = shot(cv.width / cv.height); view?.draw(cam, S, toward(S), up && Math.abs(S.h) < 90); drew = ms; labels(up); words(up);
}
function labels(up) {
  const r = cv.getBoundingClientRect(), list = []; if (view && up) { const side = S.h < 0 ? -1 : 1, e = near; for (let h = 0; h <= 6; h++) if (Math.abs(h * 15 - Math.abs(S.h)) > (e > 0.5 ? 1.5 : 5)) list.push([side, h * 15, `${side < 0 ? 12 - h : h || 12}`, e > 0.5 ? 1.2 : 2.3]); if (Math.abs(S.h) < 90) list.push([side, Math.abs(S.h), clock(stone(S), false), e > 0.5 ? 1.25 : 2.3, 1]); }
  const box = $('hours'); while (box.children.length > list.length) box.lastChild.remove(); while (box.children.length < list.length) box.append(document.createElement('span'));
  const put = []; list.sort((a, b) => (b[4] || 0) - (a[4] || 0)).forEach(([s, a, t, along, here], i) => { const el = box.children[i], q = place(cam, onScale(s, a, -along), r.width / r.height), off = !q || q[0] < 0.01 || q[0] > 0.99 || q[1] < 0.02 || q[1] > 0.98 || put.some((o) => Math.abs(o[0] - q[0]) * r.width < (o[2] || here ? 42 : 26) && Math.abs(o[1] - q[1]) * r.height < 24); if (!off) put.push([...q, here]); el.textContent = t; el.className = here ? 'here' : ''; el.style.visibility = off ? 'hidden' : ''; if (!off) el.style.transform = `translate(${(q[0] * r.width).toFixed(1)}px, ${(q[1] * r.height).toFixed(1)}px) translate(-50%, -50%)`; });
}
function words(up) {
  const ist = (ms + 19800000) / 1000 % 86400, s = stone(S), gap = ((ist - s + 129600) % 86400) - 43200; digits($('stone'), up ? clock(s) : '--:--:--'); digits($('phone'), clock(ist)); const d = new Date(ms + 19800000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const text = up ? `${live ? 'Right now in Jaipur' : `On ${d}`}, the stone is ${spell(gap)} ${gap > 0 ? 'behind' : 'ahead'}. It is not wrong.` : live ? 'The sun is down in Jaipur, so the stone has nothing to say.' : `On ${d} at this hour the sun is down, so the stone has nothing to say.`; const lead = asleep && !live ? `It is night in Jaipur now, so this is today at ${clock(ist, false)}. The stone is ${spell(gap)} behind. It is not wrong.` : text; if ($('lead').textContent !== lead) $('lead').textContent = lead;
  $('west').textContent = spell((82.5 - LON) * 240); $('wobble').textContent = `${spell(S.eot * 60)} ${S.eot > 0 ? 'ahead of' : 'behind'} an even clock`; $('gap').textContent = spell(gap); $('time').setAttribute('aria-valuetext', `${clock(ist, false)} in India, ${up ? `${clock(s, false)} by the stone` : 'sun down'}`); $('day').setAttribute('aria-valuetext', d);
}
function sync() { const m = midnight(ms); $('time').value = (ms - m) / 60000; $('day').value = Math.round((m - year()) / DAY) + 1; }
let asleep = false; const loud = () => { $('heard').textContent = `Stone ${S.alt > 0 ? clock(stone(S), false) : 'dark'}, phone ${clock((ms + 19800000) / 1000 % 86400, false)}. ${$('lead').textContent}`; };
function goLive(first) { ms = Date.now(); live = true; asleep = false; if (sun(ms).alt <= 0) { if (first) { live = false; asleep = true; ms = midnight(ms) + 10.4 * 3600000; } } sync(); now(); if (!first) loud(); }
const pick = () => { live = false; asleep = false; ms = year() + (+$('day').value - 1) * DAY + $('time').value * 60000; paint(); }; $('time').oninput = $('day').oninput = pick; $('time').onchange = $('day').onchange = () => { now(); loud(); };
$('now').onclick = () => goLive(false); setInterval(() => { if (!live || document.hidden) return; ms = Date.now(); S = sun(ms); if (Math.abs(ms - drew) > (goal ? 1000 : 15000)) now(); else words(S.alt > 0); if (document.activeElement !== $('time')) sync(); }, 250);

/** Walk up to the scale, and back. */
let step = 0; function walk(to) { goal = to; $('view').classList.toggle('near', !!to); $('close').textContent = to ? 'Step back' : 'Go closer'; $('close').setAttribute('aria-pressed', !!to); cancelAnimationFrame(step); if (calm.matches) { near = to; turn = tilt = 0; now(); return; } const a = near, b = [turn, tilt]; let past = 0, last = 0; const go = (t) => { past += last ? Math.min(50, t - last) : 0; last = t; const f = Math.min(1, past / 1600); near = a + (to - a) * f; if (to) [turn, tilt] = b.map((v) => v * (1 - f)); rough(); now(); if (f < 1) step = requestAnimationFrame(go); }; step = requestAnimationFrame(go); }
$('close').onclick = () => walk(goal ? 0 : 1);
let grab = null, maybe = null; cv.addEventListener('pointerdown', (e) => { maybe = [e.clientX, e.clientY]; }); cv.addEventListener('pointermove', (e) => { if (maybe && !grab && Math.abs(e.clientX - maybe[0]) > (e.pointerType === 'touch' ? 8 : 2)) { grab = [e.clientX, e.clientY, turn, tilt]; cv.setPointerCapture(e.pointerId); } if (!grab || near > 0.01) return; turn = clamp(grab[2] - (e.clientX - grab[0]) * 0.25, -120, 120); tilt = clamp(grab[3] + (e.clientY - grab[1]) * 0.2, -18, 50); paint(); }); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { grab = maybe = null; });
cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (!k || near > 0.01) return; e.preventDefault(); turn = clamp(turn + k[0], -120, 120); tilt = clamp(tilt + k[1], -18, 50); paint(); });

// reading the edge yourself
const mb = $('marble'), g = mb.getContext('2d'); let start = 0, truth = 0, wide = 300, shown = false, best = null, dayRim = 130; const at = () => +$('guess').value / 100 * wide;
function deal() { const r = mb.getBoundingClientRect(); wide = r.width > 700 ? 300 : 180; const m = 13 * 60 + Math.floor(Math.random() * 210); start = m * 60; truth = wide * (0.3 + Math.random() * 0.4); dayRim = rim(sun(Date.now())); shown = false; $('result').textContent = ''; $('guess').value = 50; $('read').disabled = false; slab(); }
function slab() {
  const r = mb.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W = mb.width = Math.round(r.width * k), H = mb.height = Math.round(r.height * k), x = (s) => s / wide * W, im = g.createImageData(W, 1), px = im.data; g.fillStyle = '#e9e5da'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2320';
  for (let s = 0; s <= wide; s += 2) { const min = s % 60 === 0, ten = s % 10 === 0, h = min ? 1 : ten ? 0.42 : 0.24; g.fillRect(Math.round(x(s) - k * (min ? 1 : 0.5)), H * (1 - h * 0.62), k * (min ? 2 : 1), H * h * 0.62); } g.font = `400 ${Math.round(Math.min(30, r.height * 0.13) * k)}px Rhod, serif`; for (let s = 0; s < wide; s += 60) g.fillText(clock(start + s, false), x(s) + 8 * k, H * 0.5);
  for (let i = 0; i < W; i++) { const f = shine((i / W * wide - truth) / (dayRim / 2)), lum = (0.13 + 0.87 * f) ** (1 / 2.2); px[i * 4] = 16; px[i * 4 + 1] = 24; px[i * 4 + 2] = 46; px[i * 4 + 3] = 255 * (1 - lum); } const t = document.createElement('canvas'); t.width = W; t.height = 1; t.getContext('2d').putImageData(im, 0, 0); g.drawImage(t, 0, 0, W, 1, 0, 0, W, H);
  const string = (s, c, w) => { g.fillStyle = c; g.fillRect(x(s) - w * k / 2, 0, w * k, H); }; string(at(), '#ff3d14', 3); if (shown) { string(truth, '#fff', 3); g.fillRect(Math.min(x(truth), x(at())), 0, Math.abs(x(truth) - x(at())), 5 * k); } $('guess').setAttribute('aria-valuetext', `${clock(start + at())}, ${Math.round(shine((at() - truth) / (dayRim / 2)) * 100)}% of the sun showing`);
}
$('guess').oninput = () => { if (shown) $('guess').value = held; else slab(); }; let held = 50;
$('read').onclick = () => { if (shown) return; shown = true; held = $('guess').value; const mine = Math.round(at()), real = Math.round(truth), off = Math.abs(mine - real); best = best === null ? off : Math.min(best, off); $('read').disabled = true; slab(); $('result').textContent = `You read ${clock(start + mine)}. It was ${clock(start + real)}. ${off === 0 ? 'Not even a second off.' : `That is ${off} second${off === 1 ? '' : 's'}, or ${(off * SPEED / 10).toFixed(1)} cm of marble.`}${best < off ? ` Your best is ${best}.` : ''}`; };
$('again').onclick = deal; mb.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') { drag(e); mb.setPointerCapture(e.pointerId); } else hold = e.clientX; }); let hold = null; const drag = (e) => { if (shown) return; const r = mb.getBoundingClientRect(); $('guess').value = clamp((e.clientX - r.left) / r.width * 100, 0, 100); slab(); };
mb.addEventListener('pointermove', (e) => { if (hold !== null && Math.abs(e.clientX - hold) > 6) { mb.setPointerCapture(e.pointerId); hold = null; } if (mb.hasPointerCapture(e.pointerId)) drag(e); }); mb.addEventListener('pointerup', (e) => { if (hold !== null) drag(e); hold = null; }); mb.addEventListener('pointercancel', () => { hold = null; });

try { view = viewer(cv); view.back = paint; } catch (e) { console.error(e); const im = new Image(); im.src = 'media/still.jpg'; im.alt = ''; im.className = 'still'; cv.after(im); $('close').hidden = true; }
goLive(true); size(); deal(); new ResizeObserver(size).observe(cv); let w0 = 0; new ResizeObserver(() => { const w = mb.clientWidth; if (w === w0) return; w0 = w; if ((w > 700 ? 300 : 180) !== wide) deal(); else slab(); }).observe(mb); document.fonts.ready.then(() => slab());
