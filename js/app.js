import { stars } from "./stars.js?v=1c12ca37";
import { player, CAPES } from "./skin3d.js?v=c0a356c5";
import { turns } from "./turn.js?v=f3827c11";
document.documentElement.classList.add("js");
{
const LANGS = ["fr", "en", "es", "de"];
const here = document.documentElement.lang;
let kept = null;
try { kept = localStorage.getItem("lang"); } catch {   }
const browser = (navigator.languages || [navigator.language]).map((l) => (l || "").slice(0, 2).toLowerCase()).find((l) => LANGS.includes(l)) || "fr";
const wanted = LANGS.includes(kept) ? kept : here === "fr" ? browser : here;
const lost = document.querySelector(".lost");
if (lost) {
const said = {
en: ["Lost in space.", "This page doesn't exist, or not any more.", "Back to the home page"],
es: ["Perdido en el espacio.", "Esta página no existe, o ya no existe.", "Volver al inicio"],
de: ["Verloren im Weltall.", "Diese Seite gibt es nicht oder nicht mehr.", "Zurück zur Startseite"]
}[wanted];
if (said) {
["h1", ".lede", ".btn"].forEach((s, i) => { lost.querySelector(s).textContent = said[i]; });
lost.querySelector(".btn").href = "/" + wanted + "/";
document.title = said[0].slice(0, -1) + " · Stellar Client";
}
} else if (wanted !== here && !/bot|crawl|spider|slurp|google-|bingpreview/i.test(navigator.userAgent)) {
const path = location.pathname.replace(/^\/(en|es|de)(?=\/|$)/, "") || "/";
location.replace((wanted === "fr" ? "" : "/" + wanted) + path + location.hash);
}
document.addEventListener("click", (e) => {
const a = e.target.closest("[data-lang] a[hreflang]");
if (a) try { localStorage.setItem("lang", a.getAttribute("hreflang")); } catch {   }
});
}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nav = $("[data-nav]");
const onScroll = () => nav.classList.toggle("solid", scrollY > 20);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
const burger = $("[data-burger]"), sheet = $("#sheet");
burger.addEventListener("click", () => {
const open = burger.getAttribute("aria-expanded") !== "true";
burger.setAttribute("aria-expanded", open);
sheet.hidden = !open;
document.body.style.overflow = open ? "hidden" : "";
});
$$("a", sheet).forEach((a) => a.addEventListener("click", () => burger.click()));
$$("[data-stars]").forEach(stars);
const players = new Map();
$$("[data-player]").forEach((el) => {
const d = el.dataset;
players.set(el, player(el, {
cape: d.cape, yaw: +d.yaw || 0, spin: d.spin ? +d.spin : 0,
island: d.island || "", tag: d.tag || "", fit: d.fit ? +d.fit : 72
}));
});
$$("[data-thumb]").forEach((t) => {
const c = CAPES[t.dataset.thumb];
if (!c) return;
t.style.backgroundImage = `url(${c.sheet})`;
t.style.backgroundSize = c.frames > 1 ? "800% 600%" : "100% 100%";
if (c.pixel) t.style.imageRendering = "pixelated";
});
$$(".capes-live").forEach((box) => {
const p = players.get($("[data-player]", box));
$$("[data-pick-cape]", box).forEach((b) => b.addEventListener("click", () => {
$$("[data-pick-cape]", box).forEach((o) => o.setAttribute("aria-pressed", o === b));
p.setCape(b.dataset.pickCape);
}));
});
const hero = $("[data-hero]");
if (hero && !still) {
const sky = $("[data-hero-sky]", hero), giant = $("[data-giant]", hero), stage = $("[data-stage]", hero);
let mx = 0, my = 0, cx = 0, cy = 0, sy = 0, on = true, raf = 0;
addEventListener("pointermove", (e) => {
mx = e.clientX / innerWidth - .5;
my = e.clientY / innerHeight - .5;
}, { passive: true });
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(hero);
const tick = () => {
raf = on ? requestAnimationFrame(tick) : 0;
if (!on) return;
cx += (mx - cx) * .05;
cy += (my - cy) * .05;
sy = scrollY;
sky.style.transform = `translate3d(${cx * -26}px, ${cy * -18 + sy * .35}px, 0) scale(1.04)`;
giant.style.transform = `translate3d(${cx * -12}px, ${sy * .18}px, 0)`;
stage.style.transform = `translate3d(${cx * 18}px, ${sy * -.12}px, 0) rotateX(${cy * -6}deg) rotateY(${cx * 8}deg)`;
};
raf = requestAnimationFrame(tick);
}
const skip = $("[data-skip]");
if (skip) skip.addEventListener("click", (e) => {
e.preventDefault();
const to = $("#capes");
scrollTo({ top: to.getBoundingClientRect().top + scrollY - 40, behavior: "instant" });
});
const cine = $("[data-cine]");
if (cine) {
const skies = $$("[data-cine-sky]", cine), name = $("[data-cine-name]", cine);
const count = $("[data-cine-count]", cine), fill = $("[data-cine-fill]", cine);
let at = 0;
const show = () => {
const r = cine.getBoundingClientRect();
const span = r.height - innerHeight;
const t = Math.min(1, Math.max(0, -r.top / span));
fill.style.width = (t * 100) + "%";
const i = Math.min(skies.length - 1, Math.floor(t * skies.length));
if (i === at) return;
skies[at].classList.remove("on");
skies[i].classList.add("on");
at = i;
name.textContent = skies[i].dataset.name;
name.classList.remove("swap");
void name.offsetWidth;
name.classList.add("swap");
count.textContent = String(i + 1).padStart(2, "0");
};
let near = false, queued = false;
const later = () => { if (near && !queued) { queued = true; requestAnimationFrame(() => { queued = false; show(); }); } };
new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) show(); }, { rootMargin: "50% 0px" }).observe(cine);
addEventListener("scroll", later, { passive: true });
addEventListener("resize", later, { passive: true });
show();
new IntersectionObserver(([e], o) => {
if (!e.isIntersecting) return;
$$("img", cine).forEach((img) => { img.loading = "eager"; });
o.disconnect();
}, { rootMargin: "100% 0px" }).observe(cine);
}
$$("[data-tabs]").forEach((box) => {
const tabs = $$(":scope > .tabs [data-tab]", box);
const panes = $$(":scope > [data-pane]", box);
const pick = (tab, focus) => {
for (const t of tabs) { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; }
for (const p of panes) {
const on = p.dataset.pane === tab.dataset.tab;
p.hidden = !on;
if (on) { p.classList.remove("show"); void p.offsetWidth; p.classList.add("show"); }
}
if (focus) tab.focus();
};
tabs.forEach((t, i) => {
t.addEventListener("click", () => pick(t));
t.addEventListener("keydown", (e) => {
const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
});
});
const wanted = location.hash && tabs.find((t) => "#" + t.id === location.hash);
if (wanted) pick(wanted);
});
for (const img of document.querySelectorAll("img.fade")) {
const done = () => img.classList.add("ld");
if (img.complete && img.naturalWidth) done(); else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
}
addEventListener("load", () => setTimeout(() => {
for (const img of document.querySelectorAll("[data-pane] img[loading=lazy]")) img.loading = "eager";
}, 1200), { once: true });
const langBox = document.querySelector("[data-lang]");
if (langBox) document.addEventListener("click", (e) => { if (!langBox.contains(e.target)) langBox.open = false; });
$$("[data-w]").forEach((b) => { b.style.setProperty("--w", b.dataset.w + "%"); });
const seen = new IntersectionObserver((list) => {
for (const e of list) if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
}, { rootMargin: "0px 0px -6% 0px", threshold: .06 });
$$(".reveal").forEach((r) => seen.observe(r));
const counted = new IntersectionObserver((list) => {
for (const e of list) {
if (!e.isIntersecting) continue;
counted.unobserve(e.target);
const el = e.target, to = +el.dataset.count, t0 = performance.now(), len = 1400;
const step = (now) => {
const k = Math.min(1, (now - t0) / len);
el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
if (k < 1) requestAnimationFrame(step);
};
el.textContent = "0";
requestAnimationFrame(step);
}
}, { threshold: .6 });
if (!still) $$("[data-count]").forEach((b) => counted.observe(b));
if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => {
const card = e.target.closest && e.target.closest(".glow, .glow-all > *");
if (!card) return;
const r = card.getBoundingClientRect();
card.style.setProperty("--mx", (e.clientX - r.left) + "px");
card.style.setProperty("--my", (e.clientY - r.top) + "px");
}, { passive: true });
const tilted = $(".showcase .frame.big");
if (tilted && !still) {
let near = false, queued = false;
const set = () => {
queued = false;
const r = tilted.getBoundingClientRect();
const t = Math.min(1, Math.max(0, (r.top - innerHeight * .25) / (innerHeight * .6)));
tilted.style.setProperty("--tilt", t.toFixed(3));
};
new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) set(); }, { rootMargin: "200px 0px" }).observe(tilted);
addEventListener("scroll", () => { if (near && !queued) { queued = true; requestAnimationFrame(set); } }, { passive: true });
set();
}
const copy = $("[data-copy]");
if (copy) copy.addEventListener("click", async () => {
try {
await navigator.clipboard.writeText($("[data-hash]").textContent.trim());
const said = { fr: ["Copié", "Copier"], en: ["Copied", "Copy"], es: ["Copiado", "Copiar"], de: ["Kopiert", "Kopieren"] }[document.documentElement.lang] || ["Copié", "Copier"];
copy.querySelector("span").textContent = said[0];
setTimeout(() => { copy.querySelector("span").textContent = said[1]; }, 1800);
} catch {   }
});
turns();
if ($("[data-shop]")) import("./shop.js?v=9757ce9b");
if ($("[data-reviews]")) import("./reviews.js?v=c802ea48");
const moving = new IntersectionObserver((entries) => {
for (const e of entries) {
const fig = e.target;
const sheet = fig.querySelector(".sheet");
if (e.isIntersecting && !sheet) {
const img = new Image();
img.className = "sheet";
img.alt = "";
img.decoding = "async";
img.onload = () => { if (img.isConnected) fig.classList.add("playing"); };
img.src = fig.dataset.anim;
fig.appendChild(img);
} else if (!e.isIntersecting && sheet) {
sheet.remove();
fig.classList.remove("playing");
}
}
}, { rootMargin: "100px" });
document.querySelectorAll("figure[data-anim]").forEach((f) => moving.observe(f));
