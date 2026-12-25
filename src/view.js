import { LAT, D } from './sun.js';
/** The Samrat Yantra as one distance function, traced a ray at a time. Units are metres. x east, y up, z north, origin at the low end of the long slope. */
const FS = `#version 300 es
precision highp float; float easeDown(float a, float b, float x){ return 1. - smoothstep(b, a, x); } out vec4 c; uniform vec2 size; uniform vec3 eye, right, up, fwd, sun; uniform float zoom, H, dec, half_, reading;
const float P = ${(LAT * D).toFixed(6)}, R = 15., W = 1.5, B = 44.; 
const vec3 A = vec3(0., sin(P), cos(P)), N = vec3(0., -cos(P), sin(P));
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float arch(vec2 p, float w, float h) { float a = box2(p - vec2(0., h * .5), vec2(w, h * .5)), k = w * 1.25; vec2 q = vec2(abs(p.x) + k - w, p.y - h); float b = max(length(q) - k, -q.y); return min(a, b); }
// the point on the edge that is level with the middle of the scales
vec3 hub(float s) { return vec3(s * W, R * cos(P), R * cos(P) / tan(P)); }
vec4 ring(vec3 p) { float s = p.x < 0. ? -1. : 1.; vec3 q = p - hub(s); return vec4(s * q.x, dot(q, N), dot(q, A), s); } // out, down, along
float wall(vec3 p) {
  float slope = dot(p, vec3(0., cos(P), -sin(P))), d = max(max(abs(p.x) - W, slope), max(p.z - B, -p.y));
  float st = abs(p.x) - .95, z = p.z / .62, tread = p.y - floor(z) * .62 * tan(P) + .42; d = max(d, -max(st, -tread)); // stairs up the middle
  vec2 q = p.zy; float cut = 1e3; cut = min(cut, arch(q - vec2(40., 0.), 1.5, 5.)); cut = min(cut, arch(q - vec2(35., 0.), 1.5, 5.)); cut = min(cut, arch(q - vec2(40.4, 9.), 1.1, 3.4)); cut = min(cut, arch(q - vec2(36.4, 9.), 1.1, 2.6)); cut = min(cut, arch(q - vec2(41.4, 15.3), .8, 1.6)); cut = min(cut, arch(q - vec2(20.5, 0.), 1.2, 3.6)); cut = min(cut, arch(q - vec2(16., 0.), 1., 2.4));
  d = max(d, -cut); vec3 k = p - vec3(0., B * tan(P), B - 1.7); float kiosk = box(k - vec3(0., .1, 0.), vec3(1.75, .35, 1.75)); vec3 m = vec3(abs(k.x) - 1.25, k.y - 1.5, abs(k.z) - 1.25); kiosk = min(kiosk, box(m, vec3(.17, 1.4, .17))); kiosk = min(kiosk, box(k - vec3(0., 2.95, 0.), vec3(1.95, .1, 1.95))); vec3 o = k - vec3(0., 3.05, 0.); kiosk = min(kiosk, max(length(o * vec3(1., .9, 1.)) - 1.45, -o.y)); return min(d, kiosk);
}
float scale(vec3 p) { vec4 r = ring(p); float rr = length(r.xy), an = atan(max(r.x, 1e-4), r.y); return max(max(abs(rr - R - .3) - .3, abs(r.z) - 1.4), max(-r.x, (an - 1.5708) * rr)); }
float under(vec3 p) { // the masonry that holds the scales up
  vec4 r = ring(p); float x = clamp(r.x, 0., R + .6), y = sqrt(max(0., (R + .6) * (R + .6) - x * x)); vec3 h = hub(r.w); float top = h.y - y * cos(P), z = h.z + y * sin(P), d = max(max(p.y - top + .1, abs(p.z - z) - 1.15), max(r.x - R - .6, -r.x)) * .62;
  float cx = R - 1.1; for (int i = 0; i < 3; i++) { float f = float(i), at = cx - f * 3.1; d = max(d, -arch(vec2(r.x - at, p.y), 1.05, [REP](6.2, 3.1, 1.1))); } vec3 q = vec3(r.x - R - 1.5, p.y - h.y * .5, p.z - h.z); float t = box(q, vec3(1.1, h.y * .5 + .1, 1.9)); t = max(t, -arch(vec2(p.z - h.z, p.y), .8, 2.6)); return min(d, t);
}
float ground(vec3 p) { return p.y; }
float near_(vec3 p) { return min(wall(p), min(scale(p), under(p))); }
float map(vec3 p) { vec2 q = abs(p.xz - vec2(0., 22.)) - vec2(46., 44.); float rim = max(max(q.x, q.y), -max(q.x + .9, q.y + .9)); return min(min(near_(p), p.y), max(rim, p.y - 2.6)); }
vec3 norm(vec3 p, float e) { vec2 k = vec2(1., -1.); return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)); }
float shade(vec3 p, vec3 d) { float t = .06, s = 1.; for (int i = 0; i < 90; i++) { float h = map(p + d * t); s = min(s, .5 + .5 * h / (t * .00465)); if (s < 0. || t > 70.) break; t += clamp(h * .9, .02, 3.); } s = clamp(s, 0., 1.); return s * s * (3. - 2. * s); }
float ao(vec3 p, vec3 n) { float o = 0., k = 1.; for (int i = 1; i < 6; i++) { float h = float(i) * .42; o += (h - map(p + n * h)) * k; k *= .62; } return clamp(1. - o * .42, 0., 1.); }
float shine(float x) { return x <= -1. ? 0. : x >= 1. ? 1. : .5 + (x * sqrt(1. - x * x) + asin(x)) / 3.14159265; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float line(float v, float w, float px) { float d = abs(fract(v + .5) - .5); return 1. - smoothstep(w - px, w + px, d); }
vec3 hills(vec3 d) { float x = atan(d.x, d.z) * 7., far = .030 + .034 * noise(vec2(x, 1.)) + .012 * noise(vec2(x * 4.3, 7.)), nigh = .012 + .012 * noise(vec2(x * 5., 3.)) + .006 * noise(vec2(x * 31., 9.)); return d.y < nigh ? vec3(.34, .42, .44) : d.y < far ? vec3(.60, .68, .74) : vec3(1.); }
vec3 sky(vec3 d) { float a = clamp(sun.y * 3.2, 0., 1.), low = 1. - a; vec3 z = mix(vec3(.10, .17, .36), vec3(.012, .085, .30), a), h = mix(vec3(.93, .52, .30), vec3(.20, .40, .66), smoothstep(.0, .5, a)); float t = pow(1. - max(d.y, 0.), 3.4), s = max(dot(d, sun), 0.); return mix(z, h, t * (.55 + .45 * s * low + .2 * a)) * hills(d) + vec3(1., .72, .42) * pow(s, 24.) * .16 + vec3(1., .95, .85) * smoothstep(.99995, .99999, s) * 3.; }
void main() {
  vec2 q = (gl_FragCoord.xy * 2. - size) / size.y; vec3 d = normalize(fwd * zoom + right * q.x + up * q.y), p; float t = .1; bool hit = false;
  for (int i = 0; i < 170; i++) { p = eye + d * t; float h = map(p); if (h < .0009 * t) { hit = true; break; } t += h * .92; if (t > 420.) break; }
  if (!hit && d.y < 0.) { t = -eye.y / d.y; p = eye + d * t; hit = true; }
  vec3 col = sky(d);
  if (hit) {
    float px = t / (zoom * size.y) * 2.; vec3 n = norm(p, max(.004, px * .7)); float day = smoothstep(-.02, .06, sun.y), lam = max(dot(n, sun), 0.), lit = lam > 0. && sun.y > 0. ? shade(p + n * (.02 + px), sun) : 0.; vec3 base = vec3(.74, .37, .155); float grime = noise(p.xz * .5 + p.y * .7) * .6 + noise(p.zy * 2.1 + p.x) * .4; base *= .86 + .22 * grime; float g = p.y - t * .002;
    float sc = scale(p);
    if (sc < .012 + px * 1.5 && sc < wall(p) + .001) { vec4 r = ring(p); float an = atan(r.x, r.y), rr = length(r.xy);
      if (abs(rr - R) < .05 + px * 1.5) { // the marble face, with its marks
        base = vec3(.66, .64, .59) * (.95 + .07 * noise(vec2(an * 60., r.z * 3.))); float hr = an / 1.5707963 * 6., w = px / R / 1.5707963 * 6., m = 0., e = abs(r.z); float ed = smoothstep(.0, px, e - 1.02) ; m = max(m, line(hr, .012, w)); if (w < .06) m = max(m, line(hr * 4., .03, w * 4.) * step(.35, e)); if (w < .006) m = max(m, line(hr * 60., .07, w * 60.) * ed); m = max(m, 1. - smoothstep(px, px * 2., abs(e - 1.02) - .012)); base = mix(base, vec3(.16, .13, .12), m * .85);
        float side = r.w * H; lit = side > 0. ? shine((an - side) * cos(dec) / half_) : lit; if (sun.y <= 0.) lit = 0.; lam = max(dot(vec3(-r.w * sin(an), 0., 0.) - N * cos(an), sun), 0.); float mark = abs(an - side) * R; if (reading > 0. && side > 0.) base = mix(base, vec3(.86, .13, .05), (1. - smoothstep(.02 + px * 1.2, .03 + px * 2., mark)) * step(1.02, e)); }
      else base = vec3(.72, .42, .22); }
    else if (g < .02) { float path = easeDown(1.2, 1., abs(abs(p.x) - 5.)) * 0.; vec2 u = p.xz - vec2(0., 22.); float in_ = step(max(abs(u.x) - 46., abs(u.y) - 44.), 0.); base = mix(vec3(.48, .37, .23), mix(vec3(.58, .36, .21), vec3(.17, .25, .08), smoothstep(.0, .3, abs(u.x) - 24.) * (1. - smoothstep(.0, .3, abs(u.x) - 40.))), in_) * (.88 + .2 * noise(p.xz * 1.3)); }
    else if (abs(p.x) < .96 && wall(p) < .02 && n.y > .6 && p.y < 20.) base = vec3(.70, .52, .38);
    float warm = clamp(sun.y * 2.6, 0., 1.); vec3 sunc = mix(vec3(1.5, .78, .38), vec3(1.42, 1.30, 1.12), warm) * day, amb = mix(vec3(.13, .14, .22), vec3(.27, .36, .50), warm) * (.55 + .45 * n.y) + vec3(.22, .14, .08) * max(-n.y * .5 + .5, 0.) * warm * .7;
    col = base * (sunc * lam * lit * 1.05 + amb * ao(p, n)); col = mix(col, mix(mix(vec3(.62, .45, .38), vec3(.50, .64, .80), warm), mix(vec3(.55, .36, .28), vec3(.72, .60, .49), warm), smoothstep(110., 200., t)), 1. - exp(-t * .0014 - max(0., t - 110.) * .006)); }
  col = mix(col * vec3(.035, .05, .10), col, smoothstep(-.31, .0, sun.y)); col = col * (1. + col * .12) / (1. + col * .42); c = vec4(pow(col * .92, vec3(.4545)) + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
}`.replace('[REP](6.2, 3.1, 1.1)', '(i == 0 ? 6.4 : i == 1 ? 3.2 : 1.2)');
const VS = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
/** A camera from where it stands and what it looks at. */
export function look(eye, at, zoom, shift = [0, 0]) { const fwd = unit(sub(at, eye)), right = unit(cross([0, 1, 0], fwd)), up = cross(fwd, right); const f = unit(fwd.map((v, i) => v * zoom + right[i] * shift[0] + up[i] * shift[1])); return { eye, zoom, fwd, right, up, shift, f }; }
/** Where a point in the world lands on the screen, 0 to 1 each way. */
export function place(cam, p, aspect) { const v = sub(p, cam.eye), z = dot(v, cam.fwd); return z <= 0 ? null : [((dot(v, cam.right) / z * cam.zoom - cam.shift[0]) / aspect + 1) / 2, (1 - (dot(v, cam.up) / z * cam.zoom - cam.shift[1])) / 2]; }
/** A point on a scale: side -1 is the western one, used before noon. angle is in degrees from the bottom. */
export function onScale(side, angle, along = 0) { const P = LAT * D, R = 15, a = angle * D, hub = [side * 1.5, R * Math.cos(P), R * Math.cos(P) / Math.tan(P)], n = [0, -Math.cos(P), Math.sin(P)], A = [0, Math.sin(P), Math.cos(P)]; return hub.map((v, i) => v + (i === 0 ? side * R * Math.sin(a) : 0) + n[i] * R * Math.cos(a) + A[i] * along); }
export function viewer(cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('No WebGL 2'); let p, u; const view = { back: null };
  const up = () => { p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); u = new Proxy({}, { get: (m, k) => (m[k] ??= gl.getUniformLocation(p, k)) }); };
  view.draw = (cam, s, dir, reading) => { if (gl.isContextLost()) return; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.size, cv.width, cv.height); for (const k of ['eye', 'right', 'up']) gl.uniform3fv(u[k], cam[k]); gl.uniform3fv(u.fwd, cam.fwd.map((v, i) => v + (cam.right[i] * cam.shift[0] + cam.up[i] * cam.shift[1]) / cam.zoom)); gl.uniform3fv(u.sun, dir); gl.uniform1f(u.zoom, cam.zoom); gl.uniform1f(u.H, s.h * D); gl.uniform1f(u.dec, s.dec * D); gl.uniform1f(u.half_, s.half * D); gl.uniform1f(u.reading, reading ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); view.lost?.(); }); cv.addEventListener('webglcontextrestored', () => { up(); view.back?.(); }); up(); return view;
}
