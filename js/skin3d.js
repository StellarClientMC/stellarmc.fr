// A Minecraft player in CSS 3D, cut from the skin picture: slim arms, the outer layer, and a cape of
// 16 strips that bend one after the other in the wind, painted with the animated cape. The player can
// stand on a floating island of blocks, and wears the name above the head.

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const CAPES = {
  galaxy: { sheet: "/img/cape_galaxy.jpg", frames: 1 },
  trou_noir: { sheet: "/img/cape_trou_noir.jpg", frames: 48 },
  noel: { sheet: "/img/cape_noel.jpg", frames: 48 },
  sakura: { sheet: "/img/cape_sakura.jpg", frames: 48 },
  matrice: { sheet: "/img/cape_matrice.jpg", frames: 48 }
};
const FRAME_MS = 42, COLS = 8, STRIPS = 16;

function el(cls, parent, tag = "div") {
  const d = document.createElement(tag);
  d.className = cls;
  parent.appendChild(d);
  return d;
}

/** A box w x h x d (skin pixels) whose texture starts at (u, v), grown by `grow` on each side. */
function cuboid(parent, S, w, h, d, u, v, grow = 0) {
  const box = el(grow ? "part layer" : "part", parent);
  const W = (w + 2 * grow) * S, H = (h + 2 * grow) * S, D = (d + 2 * grow) * S;
  const faces = [
    [u + d, v + d, w, h, W, H, `translateZ(${D / 2}px)`],
    [u + 2 * d + w, v + d, w, h, W, H, `rotateY(180deg) translateZ(${D / 2}px)`],
    [u, v + d, d, h, D, H, `rotateY(-90deg) translateZ(${W / 2}px)`],
    [u + d + w, v + d, d, h, D, H, `rotateY(90deg) translateZ(${W / 2}px)`],
    [u + d, v, w, d, W, D, `rotateX(90deg) translateZ(${H / 2}px)`],
    [u + d + w, v, w, d, W, D, `rotateX(-90deg) translateZ(${H / 2}px)`]
  ];
  for (const [tx, ty, tw, th, fw, fh, tr] of faces) {
    const f = el("face", box);
    const sx = fw / tw, sy = fh / th;
    f.style.width = fw + "px";
    f.style.height = fh + "px";
    f.style.backgroundSize = `${64 * sx}px ${64 * sy}px`;
    f.style.backgroundPosition = `${-tx * sx}px ${-ty * sy}px`;
    f.style.transform = `translate(-50%, -50%) ${tr}`;
  }
  return box;
}

function limb(rig, S, at, offset, size, inner, outer, grow) {
  const pivot = el("part", rig);
  pivot.style.transform = `translate3d(${at[0] * S}px, ${at[1] * S}px, ${at[2] * S}px)`;
  const hold = el("part", pivot);
  hold.style.transform = `translate3d(${offset[0] * S}px, ${offset[1] * S}px, ${offset[2] * S}px)`;
  cuboid(hold, S, ...size, ...inner);
  cuboid(hold, S, ...size, ...outer, grow);
  return pivot;
}

// ------------------------------------------------------------------ blocks, painted once

let tex = null;
function textures() {
  if (tex) return tex;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const paint = (fn) => {
    const c = document.createElement("canvas");
    c.width = c.height = 16;
    const g = c.getContext("2d");
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = fn(x, y); g.fillRect(x, y, 1, 1); }
    return c.toDataURL();
  };
  const greens = ["#5f9e3a", "#6aab41", "#57923a", "#74b54a", "#4f8a33"];
  const dirts = ["#866043", "#79553a", "#93694a", "#6b4a32", "#8c6447"];
  const stones = ["#7d7d7d", "#747474", "#868686", "#6c6c6c", "#8f8f8f"];
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const edge = Array.from({ length: 16 }, () => 2 + Math.floor(rnd() * 3));
  tex = {
    top: paint(() => pick(greens)),
    side: paint((x, y) => (y < edge[x] ? pick(greens) : y === edge[x] && rnd() < .4 ? "#4f8a33" : pick(dirts))),
    dirt: paint(() => pick(dirts)),
    stone: paint(() => pick(stones))
  };
  return tex;
}

/** One block at (x, y, z) in blocks, of a kind: grass, dirt or stone. `open` says which faces show. */
function block(parent, S, x, y, z, kind, open, k = 1) {
  const t = textures();
  const B = 16 * S * k;
  const box = el("part block", parent);
  box.style.transform = `translate3d(${x * B}px, ${y * B}px, ${z * B}px)`;
  const side = kind === "grass" ? t.side : kind === "dirt" ? t.dirt : t.stone;
  const top = kind === "grass" ? t.top : side;
  const faces = [
    ["s", side, `translateZ(${B / 2}px)`, .92], ["n", side, `rotateY(180deg) translateZ(${B / 2}px)`, .62],
    ["w", side, `rotateY(-90deg) translateZ(${B / 2}px)`, .74], ["e", side, `rotateY(90deg) translateZ(${B / 2}px)`, .82],
    ["u", top, `rotateX(90deg) translateZ(${B / 2}px)`, 1.06], ["d", kind === "grass" ? t.dirt : side, `rotateX(-90deg) translateZ(${B / 2}px)`, .42]
  ];
  for (const [k, img, tr, light] of faces) {
    if (!open.includes(k)) continue;
    const f = el("bface", box);
    f.style.width = f.style.height = B + "px";
    f.style.backgroundImage = `url(${img})`;
    f.style.transform = `translate(-50%, -50%) ${tr}`;
    f.style.filter = `brightness(${light})`;
  }
}

/** A small island torn from the ground: grass on top, earth then stone narrowing below. */
function island(parent, S, big, k) {
  const cells = new Map();
  const put = (x, y, z, kind) => cells.set(`${x},${y},${z}`, kind);
  if (big) {
    // a rough disc of grass, then earth and stone narrowing to a point
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.abs(x) + Math.abs(z) < 4) put(x, 0, z, "grass");
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) put(x, 1, z, "dirt");
    for (const [x, z] of [[2, 0], [0, 2], [-2, 0], [0, -2]]) put(x, 1, z, "dirt");
    for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) put(x, 2, z, "stone");
    for (const [x, z] of [[0, 0], [1, 0], [0, 1]]) put(x, 3, z, "stone");
    put(0, 4, 0, "stone");
  } else {
    put(0, 0, 0, "grass");
    put(0, 1, 0, "dirt");
  }
  const has = (x, y, z) => cells.has(`${x},${y},${z}`);
  for (const [key, kind] of cells) {
    const [x, y, z] = key.split(",").map(Number);
    const open = [];
    if (!has(x, y, z + 1)) open.push("s");
    if (!has(x, y, z - 1)) open.push("n");
    if (!has(x - 1, y, z)) open.push("w");
    if (!has(x + 1, y, z)) open.push("e");
    if (!has(x, y - 1, z)) open.push("u");
    if (!has(x, y + 1, z)) open.push("d");
    block(parent, S, x, y, z, kind, open, k);
  }
}

// ------------------------------------------------------------------ the player

/**
 * opts: cape (id), yaw (degrees, 0 = facing you), spin (degrees per second when idle),
 * island ("big", "small" or none), look (head follows the mouse), tag (the name above the head),
 * fit (how many skin pixels the height of the box holds)
 */
export function player(host, opts = {}) {
  const stage = host.closest("[data-stage]") || host;
  const o = Object.assign({ cape: "trou_noir", yaw: -28, spin: 7, island: "big", look: true, tag: "", fit: 72 }, opts);
  let S = 1, parts = null, cape = CAPES[o.cape] || CAPES.galaxy, strips = [];
  let yaw = o.yaw, vel = 0, dragging = false, lastX = 0, lastT = 0, idle = 9, visible = true;
  let headYaw = 0, headPitch = 0, wantYaw = 0, wantPitch = 0;
  let gust = 0, lift = 0, pinT = 0, pinYaw = 180;

  function build() {
    host.textContent = "";
    S = Math.max(4, Math.min(12, (host.parentElement.clientHeight || stage.clientHeight) / o.fit));
    const rig = el("rig", host);
    const root = el("part", rig);
    root.style.transform = `translateY(${-6 * S}px)`;
    const head = limb(root, S, [0, -12, 0], [0, -4, 0], [8, 8, 8], [0, 0], [32, 0], .5);
    const body = el("part", root);
    body.style.transform = `translateY(${-6 * S}px)`;
    cuboid(body, S, 8, 12, 4, 16, 16);
    cuboid(body, S, 8, 12, 4, 16, 32, .25);
    const armR = limb(root, S, [-5, -10, 0], [-.5, 4, 0], [3, 12, 4], [40, 16], [40, 32], .25);
    const armL = limb(root, S, [5, -10, 0], [.5, 4, 0], [3, 12, 4], [32, 48], [48, 48], .25);
    const legR = limb(root, S, [-2, 0, 0], [0, 6, 0], [4, 12, 4], [0, 16], [0, 32], .25);
    const legL = limb(root, S, [2, 0, 0], [0, 6, 0], [4, 12, 4], [16, 48], [0, 48], .25);

    // the cape: 10 x 16 x 1, cut in strips hanging one from the other
    const capeRoot = el("part", root);
    const cw = 10 * S, sh = 16 * S / STRIPS, cd = S;
    strips = [];
    let holder = capeRoot;
    for (let i = 0; i < STRIPS; i++) {
      const joint = el("part", holder);
      if (i > 0) joint.style.transform = `translateY(${sh}px)`;
      const piece = el("part", joint);
      piece.style.transform = `translateY(${sh / 2}px)`;
      const face = (w, h, tr, cls) => {
        const f = el(cls, piece);
        f.style.width = w + "px"; f.style.height = h + "px";
        f.style.transform = `translate(-50%, -50%) ${tr}`;
        return f;
      };
      const out = face(cw, sh + .6, `rotateY(180deg) translateZ(${cd / 2}px)`, "cape-out");
      face(cw, sh + .6, `translateZ(${cd / 2}px)`, "cape-in");
      face(cd, sh + .6, `rotateY(-90deg) translateZ(${cw / 2}px)`, "cape-edge");
      face(cd, sh + .6, `rotateY(90deg) translateZ(${cw / 2}px)`, "cape-edge");
      if (i === STRIPS - 1) face(cw, cd, `rotateX(-90deg) translateZ(${sh / 2}px)`, "cape-edge");
      strips.push({ joint, out, a: 0 });
      holder = joint;
    }
    paintCape();

    // the island under the feet
    let ground = null;
    if (o.island) {
      ground = el("part", rig);
      // blocks at half size: a small floating island under the feet
      const k = o.island === "big" ? .5 : .75;
      ground.style.transform = `translateY(${6 * S + 8 * S * k}px)`;
      island(ground, S, o.island === "big", k);
    }
    // the name, always facing you
    let tag = null;
    if (o.tag) {
      tag = el("tag3d", host);
      const logo = el("mark", tag, "span");
      logo.setAttribute("aria-hidden", "true");
      tag.append(o.tag);
    }
    parts = { rig, root, head, armR, armL, legR, legL, capeRoot, ground, tag };
    shownFrame = -1;
  }

  function paintCape() {
    const rows = Math.ceil(cape.frames / COLS), cols = cape.frames > 1 ? COLS : 1;
    const cw = 10 * S, ch = 16 * S, sh = ch / STRIPS;
    strips.forEach((s, i) => {
      s.out.style.backgroundImage = `url(${cape.sheet})`;
      s.out.style.backgroundSize = `${cols * cw}px ${rows * ch}px`;
      s.off = i * sh;
    });
    shownFrame = -1;
    setFrame(0);
  }

  function setFrame(f) {
    const cw = 10 * S, ch = 16 * S;
    const fx = cape.frames > 1 ? (f % COLS) * cw : 0, fy = cape.frames > 1 ? Math.floor(f / COLS) * ch : 0;
    for (const s of strips) s.out.style.backgroundPosition = `${-fx}px ${-(fy + s.off)}px`;
  }

  let before = 0, shownFrame = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || !parts) return;
    const t = now / 1000;
    const dt = Math.min(.1, (now - (before || now)) / 1000);
    before = now;
    const prevYaw = yaw;
    if (!dragging) {
      vel *= Math.pow(.94, dt * 60);
      idle += dt;
      yaw += (vel + (idle > 1.2 && !still ? o.spin / 60 : 0)) * dt * 60;
    }
    const turn = Math.abs(yaw - prevYaw) / Math.max(dt, .001);
    headYaw += (wantYaw - headYaw) * .08;
    headPitch += (wantPitch - headPitch) * .08;
    const swing = still ? 0 : Math.sin(t * 2.2) * 6;
    const breathe = still ? 0 : Math.sin(t * 1.4);
    const bob = still ? 0 : Math.sin(t * .9) * 1.2 * S;
    const p = parts;
    // while pinned (the page scrolls), the player turns to show the back, whatever its own turn was
    let shown = yaw;
    if (pinT > 0) {
      const diff = ((((pinYaw - yaw) % 360) + 540) % 360) - 180;
      shown = yaw + diff * pinT;
    }
    p.rig.style.transform = `translateY(${bob}px) rotateX(-10deg) rotateY(${shown}deg)`;
    p.head.style.transform = `translate3d(0, ${-12 * S}px, 0) rotateY(${headYaw}deg) rotateX(${headPitch}deg)`;
    p.armR.style.transform = `translate3d(${-5 * S}px, ${-10 * S}px, 0) rotateX(${swing}deg) rotateZ(${3 + breathe * 1.5}deg)`;
    p.armL.style.transform = `translate3d(${5 * S}px, ${-10 * S}px, 0) rotateX(${-swing}deg) rotateZ(${-3 - breathe * 1.5}deg)`;
    p.legR.style.transform = `translate3d(${-2 * S}px, 0, 0) rotateX(${-swing * .5}deg)`;
    p.legL.style.transform = `translate3d(${2 * S}px, 0, 0) rotateX(${swing * .5}deg)`;
    if (p.tag) p.tag.style.transform = `translate(-50%, ${bob - 29 * S - 30}px)`;

    // the wind in the cape: turning fast lifts it, a new cape makes it fly up, then it settles in waves
    lift += (Math.min(40, turn * .35) - lift) * Math.min(1, dt * 3);
    gust *= Math.pow(.2, dt);
    const base = 7 + lift + gust;
    p.capeRoot.style.transform = `translate3d(0, ${-12 * S}px, ${-2.3 * S}px) rotateX(${-base}deg)`;
    for (let i = 1; i < strips.length; i++) {
      const k = i / strips.length;
      const wave = still ? 0 : Math.sin(t * 3.1 - i * .55) * (2.2 + lift * .08 + gust * .12) * k + Math.sin(t * 1.7 - i * .3) * 1.2 * k;
      const fall = (base - 7) * -.06 * k;
      const want = wave + fall;
      const s = strips[i];
      s.a += (want - s.a) * Math.min(1, dt * 10);
      s.joint.style.transform = `translateY(${16 * S / STRIPS}px) rotateX(${-s.a}deg)`;
    }
    if (cape.frames > 1) {
      const f = still ? 0 : Math.floor(now / FRAME_MS) % cape.frames;
      if (f !== shownFrame) { shownFrame = f; setFrame(f); }
    }
  }

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("a, button")) return;
    dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0;
    stage.classList.add("dragging", "touched");
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    yaw += dx * .5;
    vel = dx * .5 * 16 / Math.max(8, now - lastT);
    lastX = e.clientX; lastT = now;
  });
  const end = () => { if (!dragging) return; dragging = false; idle = 0; stage.classList.remove("dragging"); };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  if (o.look) addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - (r.top - 22 * S);
    wantYaw = Math.max(-45, Math.min(45, dx / 10));
    wantPitch = Math.max(-25, Math.min(25, -dy / 16));
  }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  build();
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; build(); } }, { passive: true });
  requestAnimationFrame(frame);

  return {
    /** Put on another cape: the player keeps turning where it was, the new cape flies up in a gust. */
    /** Turn towards `deg` by `t` (0 = free, 1 = fully there), without losing the player's own turn. */
    pin(t, deg = 180) {
      const was = pinT;
      pinT = Math.max(0, Math.min(1, t));
      pinYaw = deg;
      if (pinT > .5 && was <= .5 && !still) gust = 45;
    },
    setCape(id) {
      if (!CAPES[id] || CAPES[id] === cape) return;
      cape = CAPES[id];
      paintCape();
      if (!still) gust = 55;
    }
  };
}
