// String lights that swing when the pointer brushes past them.
// Each strand is a small rope simulation (Verlet integration).
export function createLights(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, strands = [];
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };

  const bulb = document.createElement('canvas');
  bulb.width = bulb.height = 128;
  const b = bulb.getContext('2d');
  const g = b.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,140,.95)');
  g.addColorStop(0.16, 'rgba(255,184,77,.5)');
  g.addColorStop(0.5, 'rgba(255,160,50,.13)');
  g.addColorStop(1, 'rgba(255,150,40,0)');
  b.fillStyle = g;
  b.fillRect(0, 0, 128, 128);

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const spans = W < 700
      ? [[-0.1, 0.02, 1.1, 0.1], [-0.1, 0.22, 1.1, 0.1]]
      : [[-0.04, 0.02, 0.56, 0.06], [0.44, 0.08, 1.04, 0], [-0.04, 0.22, 1.04, 0.1]];
    strands = spans.map(([x0, y0, x1, y1]) => {
      const len = Math.hypot((x1 - x0) * W, (y1 - y0) * H);
      const n = Math.max(12, Math.round(len / 30));
      const pts = Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const x = (x0 + (x1 - x0) * t) * W;
        const y = (y0 + (y1 - y0) * t) * H + Math.sin(t * Math.PI) * H * 0.16;
        return { x, y, px: x, py: y, fixed: i === 0 || i === n, glow: 0, ph: Math.random() * 6.28 };
      });
      return { pts, seg: (len / n) * 1.045 };
    });
    for (let i = 0; i < 160; i++) step(1 / 60);
    paint(0);
  }

  function step() {
    strands.forEach(({ pts, seg }) => {
      pts.forEach((p) => {
        if (p.fixed) return;
        const vx = (p.x - p.px) * 0.985;
        const vy = (p.y - p.py) * 0.985;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + 0.16;
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 90) {
          const f = 1 - d / 90;
          p.x += mouse.vx * f * 0.12;
          p.y += mouse.vy * f * 0.12;
          p.glow = Math.max(p.glow, f);
        }
        p.glow *= 0.975;
      });
      for (let k = 0; k < 10; k++) {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], c = pts[i + 1];
          const dx = c.x - a.x, dy = c.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const diff = (d - seg) / d / 2;
          if (!a.fixed) { a.x += dx * diff * (c.fixed ? 2 : 1); a.y += dy * diff * (c.fixed ? 2 : 1); }
          if (!c.fixed) { c.x -= dx * diff * (a.fixed ? 2 : 1); c.y -= dy * diff * (a.fixed ? 2 : 1); }
        }
      }
    });
    mouse.vx *= 0.8;
    mouse.vy *= 0.8;
  }

  function paint(time) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    strands.forEach(({ pts }) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      }
      ctx.strokeStyle = 'rgba(160,172,230,.5)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      pts.forEach((p, i) => {
        if (p.fixed || i % 2) return;
        const pulse = 0.86 + 0.14 * Math.sin(time * 0.0012 + p.ph);
        const r = (34 + p.glow * 40) * pulse;
        ctx.globalAlpha = Math.min(1, 0.72 * pulse + p.glow * 0.4);
        ctx.drawImage(bulb, p.x - r, p.y + 9 - r, r * 2, r * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      pts.forEach((p, i) => {
        if (p.fixed || i % 2) return;
        ctx.fillStyle = '#20274d';
        ctx.fillRect(p.x - 2, p.y - 1, 4, 5);
        ctx.fillStyle = '#ffe9bd';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 9, 4, 5.4, 0, 0, 6.3);
        ctx.fill();
      });
    });
  }

  let raf = 0;
  function frame(t) {
    raf = requestAnimationFrame(frame);
    step();
    paint(t);
  }

  build();
  return {
    resize: build,
    move(x, y) {
      if (mouse.x > -900) {
        mouse.vx = Math.max(-40, Math.min(40, x - mouse.x));
        mouse.vy = Math.max(-40, Math.min(40, y - mouse.y));
      }
      mouse.x = x;
      mouse.y = y;
    },
    leave() { mouse.x = mouse.y = -999; },
    start() { if (!raf && !reduced) raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
