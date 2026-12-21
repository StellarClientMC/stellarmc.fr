const W = 160, H = 256, TAU = Math.PI * 2, LOOP = 48 * 42;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
class JRandom {
constructor(seed) {
this.lo = (seed & 0xffffff) ^ 0xece66d;
this.hi = (Math.floor(seed / 0x1000000) & 0xffffff) ^ 0x5de;
}
next(bits) {
const p0 = this.lo * 0xece66d;
const p1 = (this.hi * 0xece66d + this.lo * 0x5de) % 0x1000000;
const total = p0 + p1 * 0x1000000 + 0xb;
this.lo = total % 0x1000000;
this.hi = Math.floor(total / 0x1000000) % 0x1000000;
return Math.floor((this.hi * 0x1000000 + this.lo) / 2 ** (48 - bits));
}
nextInt(n) {
let r = this.next(31);
const m = n - 1;
if ((n & m) === 0) return Math.floor(n * r / 2147483648);
for (let u = r; ; u = this.next(31)) {
r = u % n;
if (u - r + m < 2147483648) return r;
}
}
nextFloat() { return this.next(24) / 16777216; }
nextDouble() { return (this.next(26) * 134217728 + this.next(27)) / 9007199254740992; }
}
const rgba = (rgb, a) => `rgba(${rgb >> 16 & 255},${rgb >> 8 & 255},${rgb & 255},${Math.round(Math.min(1, Math.max(0, a)) * 255) / 255})`;
const mix = (a, b, t) => {
const ch = (s) => Math.round(((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * t);
return ((ch(24) << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
};
function glow(g, x, y, r, rgb, a) {
if (r <= 0.2 || a <= 0.01) return;
const gr = g.createRadialGradient(x, y, 0, x, y, r);
gr.addColorStop(0, rgba(rgb, a));
gr.addColorStop(0.35, rgba(rgb, a * 0.45));
gr.addColorStop(1, rgba(rgb, 0));
g.fillStyle = gr;
g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function dot(g, x, y, r, rgb, a) {
g.fillStyle = rgba(rgb, a);
g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function line(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function cloth(img, k, top, bottom, seed, grain) {
const rnd = new JRandom(seed), iw = img.width, ih = img.height, d = img.data;
const r0 = top >> 16 & 255, g0 = top >> 8 & 255, b0 = top & 255, r1 = bottom >> 16 & 255, g1 = bottom >> 8 & 255, b1 = bottom & 255;
const sheen = new Float32Array(iw);
for (let x = 0; x < iw; x++) {
const u = x / (iw - 1);
sheen[x] = 1 + 0.16 * Math.exp(-(((u - 0.42) / 0.22) ** 2)) - 0.12 * Math.abs(u - 0.5) * 2 * (Math.abs(u - 0.5) * 2) * (Math.abs(u - 0.5) * 2);
}
for (let y = 0, o = 0; y < ih; y++) {
const v = y / (ih - 1);
const R = r0 + (r1 - r0) * v, G = g0 + (g1 - g0) * v, B = b0 + (b1 - b0) * v;
for (let x = 0; x < iw; x++, o += 4) {
const weave = 1 + grain * ((((Math.floor(x / k) + Math.floor(y / k)) & 1) === 0 ? 0.5 : -0.5) + (rnd.nextFloat() - 0.5) * 0.6);
const f = sheen[x] * weave;
d[o] = R * f; d[o + 1] = G * f; d[o + 2] = B * f; d[o + 3] = 255;
}
}
}
function border(g, rgb, a) {
g.lineWidth = 3; g.strokeStyle = rgba(rgb, a);
g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 5); g.stroke();
g.lineWidth = 1.2; g.strokeStyle = rgba(rgb, a * 0.6);
g.beginPath(); g.roundRect(12, 12, W - 24, H - 24, 3); g.stroke();
}
function crystal(g, x, y, r, rot, rgb, a) {
g.strokeStyle = rgba(rgb, a);
g.lineWidth = Math.max(0.8, r * 0.14); g.lineCap = "round"; g.lineJoin = "round";
for (let k = 0; k < 6; k++) {
const an = rot * TAU + k * TAU / 6, ca = Math.cos(an), sa = Math.sin(an);
line(g, x, y, x + ca * r, y + sa * r);
for (const f of [0.45, 0.72]) {
const bx = x + ca * r * f, by = y + sa * r * f, l = r * (0.85 - f) * 0.9;
for (let s = -1; s <= 1; s += 2) { const b = an + s * 0.75; line(g, bx, by, bx + Math.cos(b) * l, by + Math.sin(b) * l); }
}
}
g.lineCap = "butt";
}
function blossomPetal(g, x, y, s, rot, rgb, a) {
g.save();
g.translate(x, y); g.rotate(rot);
g.beginPath();
g.moveTo(0, -s);
g.bezierCurveTo(s * 0.9, -s * 0.8, s * 0.7, s * 0.6, 0, s);
g.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.9, -s * 0.8, 0, -s);
g.fillStyle = rgba(rgb, a); g.fill();
g.strokeStyle = rgba(0xff8cb3, a * 0.6); g.lineWidth = 0.6;
line(g, 0, -s * 0.6, 0, s * 0.5);
g.restore();
}
function star(g, x, y, ro, ri, pts, rot) {
g.beginPath();
for (let k = 0; k < pts * 2; k++) {
const r = k % 2 === 0 ? ro : ri, a = rot + k * Math.PI / pts;
if (k === 0) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
}
g.closePath();
}
function base(kind, k) {
const c = document.createElement("canvas");
c.width = W * k; c.height = H * k;
const g = c.getContext("2d");
const img = g.createImageData(c.width, c.height);
const C = { noel: [0x9e1426, 0x4e0814, 11, 0.05], sakura: [0xffd3e2, 0xf28db2, 51, 0.03], matrice: [0x031208, 0x010402, 71, 0.03], trou_noir: [0x150a2e, 0x05030f, 91, 0.03] }[kind] || [0x303030, 0x101010, 1, 0.04];
cloth(img, k, ...C);
g.putImageData(img, 0, 0);
g.setTransform(k, 0, 0, k, 0, 0);
if (kind === "noel") {
const r = new JRandom(5);
for (let i = 0; i < 14; i++) crystal(g, 20 + r.nextInt(W - 40), 40 + r.nextInt(H - 70), 5 + r.nextInt(6), r.nextFloat(), 0xe8b85a, 0.10);
for (let i = 0; i < 90; i++) glow(g, i * (W / 89), H - 16 + 3 * Math.sin(i * 1.7), 11, 0xffffff, 0.55);
const gr = g.createLinearGradient(0, H - 22, 0, H - 14);
gr.addColorStop(0, rgba(0xffffff, 0)); gr.addColorStop(1, rgba(0xf4f7ff, 0.95));
g.fillStyle = gr; g.fillRect(0, H - 22, W, 22);
border(g, 0xf2c46b, 0.85);
} else if (kind === "sakura") {
g.strokeStyle = rgba(0x3a2028, 1); g.lineCap = "round"; g.lineJoin = "round";
g.lineWidth = 6;
g.beginPath(); g.moveTo(-5, 40); g.bezierCurveTo(40, 30, 80, 60, W + 5, 22); g.stroke();
g.lineWidth = 3;
g.beginPath(); g.moveTo(60, 46); g.quadraticCurveTo(75, 75, 62, 96); g.stroke();
g.beginPath(); g.moveTo(110, 38); g.quadraticCurveTo(130, 60, 150, 64); g.stroke();
g.lineCap = "butt";
const r = new JRandom(2);
for (const a of [[20, 36], [44, 38], [70, 48], [64, 80], [96, 42], [120, 46], [146, 60], [138, 30], [60, 96]]) {
for (let q = 0; q < 5; q++) { const an = q * TAU / 5 + r.nextDouble(); blossomPetal(g, a[0] + Math.cos(an) * 4.5, a[1] + Math.sin(an) * 4.5, 4.6, an, 0xffb7cf, 1); }
dot(g, a[0], a[1], 2, 0xffe08a, 1);
}
} else if (kind === "trou_noir") {
glow(g, 34, 46, 60, 0x5b2bd6, 0.22);
glow(g, 130, 196, 74, 0x2440c8, 0.20);
glow(g, 120, 40, 40, 0xc23bd8, 0.12);
}
return c;
}
const LIGHTS = [0xff5a6b, 0xffd27a, 0x7cf0b0, 0xfff1e0, 0x8fd0ff];
function noel(g, p) {
const sx = W / 2, sy = 34, pulse = 0.8 + 0.2 * Math.sin(p * TAU);
glow(g, sx, sy, 34 * pulse, 0xffd27a, 0.55);
g.lineWidth = 2; g.lineCap = "round";
for (let k = 0; k < 8; k++) {
const an = p * TAU / 4 + k * TAU / 8, len = (k % 2 === 0 ? 26 : 16) * pulse;
const ex = sx + Math.cos(an) * len, ey = sy + Math.sin(an) * len;
const gr = g.createLinearGradient(sx, sy, ex, ey);
gr.addColorStop(0, rgba(0xfff1c4, 0.55)); gr.addColorStop(1, rgba(0xfff1c4, 0));
g.strokeStyle = gr; line(g, sx, sy, ex, ey);
}
g.lineCap = "butt";
g.fillStyle = rgba(0xffe7a3, 1); star(g, sx, sy, 11, 4.6, 5, -Math.PI / 2); g.fill();
g.fillStyle = rgba(0xffffff, 0.9); star(g, sx, sy, 5, 2.2, 5, -Math.PI / 2); g.fill();
const n = 11, gy = 150;
g.beginPath(); g.moveTo(10, gy - 18); g.quadraticCurveTo(W * 0.27, gy + 22, W / 2, gy - 6); g.quadraticCurveTo(W * 0.73, gy + 22, W - 10, gy - 18);
g.lineWidth = 1.6; g.strokeStyle = rgba(0x173a22, 0.95); g.stroke();
for (let i = 0; i < n; i++) {
const u = (i + 0.5) / n, half = u < 0.5 ? u * 2 : (u - 0.5) * 2;
const x0 = u < 0.5 ? 10 : W / 2, x1 = u < 0.5 ? W / 2 : W - 10, y0 = u < 0.5 ? gy - 18 : gy - 6, y1 = u < 0.5 ? gy - 6 : gy - 18;
const cx = (x0 + x1) / 2, cy = gy + 22;
const x = (1 - half) * (1 - half) * x0 + 2 * (1 - half) * half * cx + half * half * x1;
const y = (1 - half) * (1 - half) * y0 + 2 * (1 - half) * half * cy + half * half * y1 + 4;
const tw = 0.45 + 0.55 * Math.max(0, Math.sin(p * TAU * 2 - i * 0.9));
const col = LIGHTS[i % LIGHTS.length];
glow(g, x, y, 13, col, 0.6 * tw);
dot(g, x, y, 3.2, col, 0.75 + 0.25 * tw);
dot(g, x - 0.9, y - 1, 1.1, 0xffffff, 0.8 * tw);
}
const r = new JRandom(77);
for (let i = 0; i < 46; i++) {
const x0 = r.nextDouble() * W, y0 = r.nextDouble() * H, size = 0.9 + r.nextDouble() * 2.2;
const trips = 1 + (size > 2.2 ? 1 : 0);
const y = (y0 + p * trips * (H + 20)) % (H + 20) - 10, x = x0 + Math.sin(p * TAU + i) * 4;
if (size > 2.6) crystal(g, x, y, size * 1.6, p + i * 0.1, 0xffffff, 0.85); else glow(g, x, y, size * 1.8, 0xffffff, 0.9);
}
}
function sakura(g, p) {
const r = new JRandom(17);
for (let i = 0; i < 26; i++) {
const x0 = r.nextDouble() * (W + 60), y0 = r.nextDouble() * H, s = 3 + r.nextDouble() * 3;
const y = (y0 + p * (H + 20)) % (H + 20) - 10;
const x = (x0 - p * 60 + W + 60) % (W + 60) - 30 + Math.sin(p * TAU * 2 + i) * 5;
blossomPetal(g, x, y, s, p * TAU * (i % 2 === 0 ? 1 : -1) + i, i % 3 === 0 ? 0xffffff : 0xffc4d8, 0.95);
}
}
const HX = W / 2, HY = 116, HOLE = 25, TILT = -24 * Math.PI / 180, FLAT = 0.34;
const tone = (u) => (u < 0.4 ? mix(0xfff3e4ff, 0xffa35cff, u / 0.4) : mix(0xffa35cff, 0xff3e3bdc, (u - 0.4) / 0.6)) & 0xffffff;
function hole(g, p) {
const r = new JRandom(23);
for (let i = 0; i < 70; i++) {
const x = r.nextDouble() * W, y = r.nextDouble() * H, size = 0.5 + r.nextDouble() * 0.9;
const tw = 0.35 + 0.65 * Math.max(0, Math.sin(p * TAU * (1 + i % 2) + i * 1.9));
dot(g, x, y, size, i % 5 === 0 ? 0xd9c2ff : 0xffffff, tw * 0.9);
if (i % 14 === 0) glow(g, x, y, 5, 0xc9b0ff, 0.5 * tw);
}
glow(g, HX, HY, 92, 0x7a35ff, 0.42);
disc(g, p, true);
const q = HOLE + 2.5;
[[0xb07bff, 0.16, 11], [0xb07bff, 0.30, 6.5], [0xfff0ff, 0.65, 3.2], [0xfff0ff, 0.95, 1.5]].forEach(([c, a, w]) => {
g.strokeStyle = rgba(c, a); g.lineWidth = w;
g.beginPath(); g.arc(HX, HY, q, 0, TAU); g.stroke();
});
g.fillStyle = rgba(0x030108, 1);
g.beginPath(); g.arc(HX, HY, HOLE, 0, TAU); g.fill();
disc(g, p, false);
}
function disc(g, p, far) {
g.save();
g.translate(HX, HY); g.rotate(TILT); g.scale(1, FLAT);
g.beginPath(); g.rect(-200, far ? -400 : 0, 400, 400); g.clip();
g.lineWidth = 7;
for (let k = 0; k < 9; k++) {
const q = 34 + k * 4.6;
g.strokeStyle = rgba(tone(k / 8), 0.30 * (1 - k / 11));
g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke();
}
const r = new JRandom(64);
for (let i = 0; i < 64; i++) {
const u = Math.pow(r.nextFloat(), 0.8);
const q = 31 + u * 45, at = r.nextDouble() * 360, len = 34 + r.nextDouble() * 70;
const laps = u < 0.3 ? 3 : u < 0.65 ? 2 : 1;
const from = at - p * 360 * laps;
const a = (0.55 + 0.45 * r.nextFloat()) * (1 - 0.45 * u), wide = (1.2 + r.nextDouble() * 2.6) * (1.25 - 0.5 * u);
for (let k = 0; k < 5; k++) {
g.strokeStyle = rgba(k === 0 ? mix(0xff000000 | tone(u), 0xffffffff, 0.45) & 0xffffff : tone(u), a * (1 - k / 5));
g.lineWidth = wide * (1 - k * 0.12);
const s = from + k * len / 5, e = s + len / 5 + 0.6;
g.beginPath(); g.arc(0, 0, q, -s * Math.PI / 180, -e * Math.PI / 180, true); g.stroke();
}
}
g.restore();
const s = new JRandom(8);
for (let i = 0; i < 16; i++) {
const life = (s.nextDouble() + p) % 1, an = s.nextDouble() * TAU - life * life * TAU * 1.4, q = 94 - 66 * life * (0.4 + 0.6 * life);
if ((Math.sin(an) < 0) !== far) continue;
const ex = Math.cos(an) * q, ey = Math.sin(an) * q * FLAT;
const x = HX + ex * Math.cos(TILT) - ey * Math.sin(TILT), y = HY + ex * Math.sin(TILT) + ey * Math.cos(TILT);
const a = Math.min(1, life * 5) * Math.min(1, (1 - life) * 6);
glow(g, x, y, 4.5, 0xd2a8ff, 0.8 * a);
dot(g, x, y, 1.1, 0xffffff, a);
}
}
const GLYPHS = "01STELAR<>{}[]#$%&*+=/";
function matrice(g, p) {
g.font = "bold 12px ui-monospace, Consolas, monospace";
const r = new JRandom(31);
for (let col = 0; col < 12; col++) {
const x = 6 + col * (W - 12) / 12;
const trips = 1 + r.nextInt(2);
const head = (r.nextDouble() * (H + 120) + p * trips * (H + 120)) % (H + 120);
const len = 10 + r.nextInt(10);
for (let k = 0; k < len; k++) {
const y = head - k * 13;
if (y < -12 || y > H + 12) continue;
const ch = GLYPHS.charAt((col * 7 + k * 3 + Math.floor(p * 12)) % GLYPHS.length);
g.fillStyle = k === 0 ? rgba(0xe8ffe8, 1) : rgba(0x3dff7a, 0.85 * (1 - k / len));
g.fillText(ch, x, y);
}
}
}
const PAINT = { noel, sakura, matrice, trou_noir: hole };
export const PAINTED = Object.keys(PAINT);
const live = new Set();
let raf = 0;
function tick(now) {
raf = live.size ? requestAnimationFrame(tick) : 0;
const p = (now % LOOP) / LOOP;
for (const c of live) c.draw(p);
}
export function capeArt(canvas, kind) {
if (!PAINT[kind]) return;
let k = 0, back = null;
const g = canvas.getContext("2d");
const fit = () => {
const want = Math.min(4, Math.max(2, Math.ceil(canvas.clientWidth * (devicePixelRatio || 1) / W)));
if (want === k) return;
k = want;
canvas.width = W * k; canvas.height = H * k;
back = base(kind, k);
};
const item = {
draw(p) {
g.setTransform(1, 0, 0, 1, 0, 0);
g.drawImage(back, 0, 0);
g.setTransform(k, 0, 0, k, 0, 0);
PAINT[kind](g, p);
}
};
fit();
item.draw(0);
canvas.classList.add("ready");
if (still) return;
new IntersectionObserver(([e]) => {
if (e.isIntersecting) { fit(); live.add(item); if (!raf) raf = requestAnimationFrame(tick); } else live.delete(item);
}, { rootMargin: "60px" }).observe(canvas);
}
