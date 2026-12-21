import { stars } from "./stars.js?v=1c12ca37";
import { player, CAPES } from "./skin3d.js?v=ddba44b8";

document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ------------------------------------------------------------------ nav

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

// ------------------------------------------------------------------ stars and players

$$("[data-stars]").forEach(stars);

const players = new Map();
$$("[data-player]").forEach((el) => {
  const d = el.dataset;
  players.set(el, player(el, {
    cape: d.cape, yaw: +d.yaw || 0, spin: d.spin ? +d.spin : 0,
    island: d.island || "", tag: d.tag || "", fit: d.fit ? +d.fit : 72
  }));
});

// the capes to choose from: each button shows the first picture of its cape, and puts it on the player
$$("[data-thumb]").forEach((t) => {
  const c = CAPES[t.dataset.thumb];
  if (!c) return;
  t.style.backgroundImage = `url(${c.sheet})`;
  t.style.backgroundSize = c.frames > 1 ? "800% 600%" : "100% 100%";
});
$$(".capes-live").forEach((box) => {
  const p = players.get($("[data-player]", box));
  $$("[data-pick-cape]", box).forEach((b) => b.addEventListener("click", () => {
    $$("[data-pick-cape]", box).forEach((o) => o.setAttribute("aria-pressed", o === b));
    p.setCape(b.dataset.pickCape);
  }));
});

// ------------------------------------------------------------------ the hero: the scene leans with the mouse, the sky drifts on scroll

const hero = $("[data-hero]");
if (hero && !still) {
  const sky = $("[data-hero-sky]", hero), giant = $("[data-giant]", hero), stage = $("[data-stage]", hero);
  let mx = 0, my = 0, cx = 0, cy = 0, sy = 0, on = true;
  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - .5;
    my = e.clientY / innerHeight - .5;
  }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(hero);
  const tick = () => {
    requestAnimationFrame(tick);
    if (!on) return;
    cx += (mx - cx) * .05;
    cy += (my - cy) * .05;
    sy = scrollY;
    sky.style.transform = `translate3d(${cx * -26}px, ${cy * -18 + sy * .35}px, 0) scale(1.04)`;
    giant.style.transform = `translate3d(${cx * -12}px, ${sy * .18}px, 0)`;
    stage.style.transform = `translate3d(${cx * 18}px, ${sy * -.12}px, 0) rotateX(${cy * -6}deg) rotateY(${cx * 8}deg)`;
  };
  requestAnimationFrame(tick);
}

// skip the skies: straight to what comes after them
const skip = $("[data-skip]");
if (skip) skip.addEventListener("click", (e) => {
  e.preventDefault();
  const to = $("#capes");
  scrollTo({ top: to.getBoundingClientRect().top + scrollY - 40, behavior: "instant" });
});

// ------------------------------------------------------------------ the skies, one after the other as you scroll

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
  addEventListener("scroll", show, { passive: true });
  addEventListener("resize", show, { passive: true });
  show();
  // the next skies load before they are needed
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    $$("img", cine).forEach((img) => { img.loading = "eager"; });
    o.disconnect();
  }, { rootMargin: "100% 0px" }).observe(cine);
}

// ------------------------------------------------------------------ tabs (the tour of the menu, the cosmetics)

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
  // a link to one tab (#ct-wings) opens it
  const wanted = location.hash && tabs.find((t) => "#" + t.id === location.hash);
  if (wanted) pick(wanted);
});

// the measured bars fill when they come into view
$$("[data-w]").forEach((b) => { b.style.setProperty("--w", b.dataset.w + "%"); });

// ------------------------------------------------------------------ appearing on scroll

const seen = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
}, { rootMargin: "0px 0px -6% 0px", threshold: .06 });
$$(".reveal").forEach((r) => seen.observe(r));

// ------------------------------------------------------------------ the download page

const copy = $("[data-copy]");
if (copy) copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("[data-hash]").textContent.trim());
    copy.querySelector("span").textContent = "Copié";
    setTimeout(() => { copy.querySelector("span").textContent = "Copier"; }, 1800);
  } catch { /* the text stays selectable */ }
});
