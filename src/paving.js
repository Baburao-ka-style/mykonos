// Tileable "crazy paving": the dark stone and pale grout floor at Mykonos.
// Used for the 3D terrace floor and, as a blob URL, for the footer ground.
export function pavingCanvas(size = 512, cells = 6, palette = {}) {
  const stones = palette.stones || [[74, 62, 56], [88, 72, 63], [64, 55, 52], [97, 80, 69]];
  const grout = palette.grout || [222, 203, 172];
  const gap = palette.gap ?? 0.085;

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = [];
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      pts.push({
        x: i + 0.12 + rnd() * 0.76,
        y: j + 0.12 + rnd() * 0.76,
        c: stones[(rnd() * stones.length) | 0],
        v: 0.88 + rnd() * 0.24,
      });
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px / size) * cells;
      const y = (py / size) * cells;
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      let d1 = 9, d2 = 9, best = pts[0];
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const gx = cx + ox;
          const gy = cy + oy;
          const p = pts[((gy + cells) % cells) * cells + ((gx + cells) % cells)];
          const dx = x - (p.x + Math.floor(gx / cells) * cells);
          const dy = y - (p.y + Math.floor(gy / cells) * cells);
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d;
        }
      }
      const edge = Math.min(1, Math.max(0, (d2 - d1 - gap) / 0.035));
      const noise = 0.94 + Math.random() * 0.12;
      const k = (py * size + px) * 4;
      for (let c = 0; c < 3; c++) {
        img.data[k + c] = (grout[c] * (1 - edge) + best.c[c] * best.v * edge) * noise;
      }
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
