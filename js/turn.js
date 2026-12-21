const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function video(src) {
const v = document.createElement("video");
v.muted = true;
v.loop = true;
v.playsInline = true;
v.setAttribute("muted", "");
v.setAttribute("playsinline", "");
v.preload = "auto";
v.src = src;
return v;
}
const near = new IntersectionObserver((list) => {
for (const e of list) {
const el = e.target, s = el._film;
if (!s) continue;
if (e.isIntersecting) {
if (!s.idle) {
s.idle = video(el.dataset.film);
s.idle.className = "idle";
s.idle.addEventListener("playing", () => el.classList.add("on"), { once: true });
el.appendChild(s.idle);
}
if (!still && !s.hover) s.idle.play().catch(() => {});
} else if (s.idle) {
s.idle.pause();
if (s.spin) s.spin.pause();
}
}
}, { rootMargin: "200px 0px" });
export function turns(root = document) {
for (const el of root.querySelectorAll("[data-film]")) {
if (el.dataset.live) continue;
el.dataset.live = "1";
const s = (el._film = { idle: null, spin: null, hover: false });
const host = el.closest("[data-item], .citem") || el;
if (!still && el.dataset.spin) {
host.addEventListener("pointerenter", () => {
s.hover = true;
if (!s.spin) {
s.spin = video(el.dataset.spin);
s.spin.className = "spin";
el.appendChild(s.spin);
}
s.spin.currentTime = 0;
s.spin.play().then(() => { if (s.hover) el.classList.add("turning"); }).catch(() => {});
});
host.addEventListener("pointerleave", () => {
s.hover = false;
el.classList.remove("turning");
if (s.idle) s.idle.play().catch(() => {});
setTimeout(() => { if (!s.hover && s.spin) s.spin.pause(); }, 300);
});
}
near.observe(el);
}
}
