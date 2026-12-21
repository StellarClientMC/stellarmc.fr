// A quiet night sky on a canvas: stars that twinkle, a rare shooting star.
// And cherry petals, square like the game's, drifting across the top of the page.

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function loop(canvas, setup, draw) {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, visible = false, raf = 0, last = 0, state = null;
  const size = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.6);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state = setup(w, h);
  };
  const frame = (now) => {
    raf = visible ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(50, now - (last || now)) / 1000;
    last = now;
    ctx.clearRect(0, 0, w, h);
    draw(ctx, state, w, h, dt);
  };
  size();
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth === width && !still) return; width = innerWidth; size(); if (still) draw(ctx, state, w, h, 0); }, { passive: true });
  if (still) { draw(ctx, state, w, h, 0); return; }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(canvas);
}

export function stars(canvas) {
  const shooting = [];
  loop(canvas, (w, h) => Array.from({ length: Math.round(Math.min(320, w * h / 3200)) }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() ** 3 * 1.3 + .3,
    t: Math.random() * 6.3, s: .5 + Math.random() * 1.6, a: .3 + Math.random() * .6
  })), (ctx, list, w, h, dt) => {
    for (const s of list) {
      s.t += dt * s.s;
      ctx.globalAlpha = s.a * (.6 + .4 * Math.sin(s.t));
      ctx.fillStyle = "#fff";
      ctx.fillRect(s.x, s.y, s.r * 1.4, s.r * 1.4);
    }
    ctx.globalAlpha = 1;
    if (Math.random() < dt * .08 && !shooting.length) {
      shooting.push({ x: Math.random() * w * .7, y: Math.random() * h * .35, vx: 420 + Math.random() * 260, vy: 120 + Math.random() * 90, life: 1 });
    }
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.1;
      if (s.life <= 0) { shooting.splice(i, 1); continue; }
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * .15, s.y - s.vy * .15);
      g.addColorStop(0, `rgba(255,255,255,${s.life * .9})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .15, s.y - s.vy * .15); ctx.stroke();
    }
  });
}

export function petals(canvas) {
  const COLORS = ["#f7b9d4", "#f3a3c6", "#fbd0e2", "#ec93bb"];
  const make = (w, h, any) => ({
    x: Math.random() * w * 1.2 - w * .1, y: any ? Math.random() * h : -10,
    s: 4 + Math.random() * 4, vy: 18 + Math.random() * 22, vx: 10 + Math.random() * 18,
    ph: Math.random() * 6.3, c: COLORS[Math.random() * COLORS.length | 0]
  });
  loop(canvas, (w, h) => ({ list: Array.from({ length: Math.round(Math.min(22, w / 60)) }, () => make(w, h, true)), w, h }), (ctx, st, w, h, dt) => {
    for (const p of st.list) {
      p.ph += dt * 1.6;
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.ph) * 14) * dt;
      if (p.y > h + 10 || p.x > w + 10) Object.assign(p, make(w, h, false));
      const flip = Math.abs(Math.cos(p.ph * .8));
      ctx.globalAlpha = .75 * Math.min(1, (h - p.y) / 160);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.s, Math.max(1, p.s * flip));
    }
    ctx.globalAlpha = 1;
  });
}
