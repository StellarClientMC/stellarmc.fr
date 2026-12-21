const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = new IntersectionObserver((list) => {
for (const e of list) {
if (!e.isIntersecting) continue;
const el = e.target;
const img = new Image();
img.onload = () => { el.style.backgroundImage = `url("${el.dataset.turn}")`; el.classList.add("on"); };
img.src = el.dataset.turn;
io.unobserve(el);
}
}, { rootMargin: "400px 0px" });
export function turns(root = document) {
for (const el of root.querySelectorAll("[data-turn]")) {
if (el.dataset.live) continue;
el.dataset.live = "1";
const n = +el.dataset.frames || 13, mid = (n - 1) / 2;
let at = mid, want = mid, raf = 0;
const show = () => { el.style.backgroundPosition = `${(Math.round(at) / (n - 1)) * 100}% 0`; };
const step = () => {
at += (want - at) * 0.2;
if (Math.abs(want - at) < 0.04) { at = want; raf = 0; } else raf = requestAnimationFrame(step);
show();
};
const go = (w) => { want = w; if (!raf) raf = requestAnimationFrame(step); };
const host = el.closest("[data-item], .citem, .turn-host") || el;
if (!still) {
host.addEventListener("pointermove", (e) => {
const r = el.getBoundingClientRect();
go(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (n - 1));
});
host.addEventListener("pointerleave", () => go(mid));
}
show();
io.observe(el);
}
}
