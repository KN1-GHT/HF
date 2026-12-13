const COLORS = ['#D4AE7A', '#E8CDE2', '#25415F', '#85600F', '#8FACCB', '#F0DDC0'];
const GRAVITY = 1500;
const LIFETIME = 2.2;

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  color: string;
  resting: boolean;
}

/** Bursts confetti from an element; pieces that fall back onto it settle there. */
export function burstConfetti(target: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100';
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const rect = target.getBoundingClientRect();
  const pieces: Piece[] = Array.from({ length: 90 }, (_, i) => ({
    x: rect.left + rect.width * (0.3 + Math.random() * 0.4),
    y: rect.top,
    vx: (Math.random() - 0.5) * 560,
    vy: -380 - Math.random() * 460,
    w: 5 + Math.random() * 4,
    h: 3 + Math.random() * 3,
    angle: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 14,
    color: COLORS[i % COLORS.length],
    resting: false,
  }));

  const start = performance.now();
  let last = start;

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.032);
    const elapsed = (now - start) / 1000;
    last = now;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = Math.max(0, Math.min(1, (LIFETIME - elapsed) / 0.5));

    for (const p of pieces) {
      if (!p.resting) {
        const previousY = p.y;
        p.vy += GRAVITY * dt;
        p.vx *= 1 - 0.9 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        const landed =
          p.vy > 0 &&
          previousY <= rect.top &&
          p.y >= rect.top &&
          p.x > rect.left &&
          p.x < rect.right;
        if (landed) {
          p.y = rect.top - p.h / 2;
          if (p.vy > 260) {
            p.vy *= -0.22;
            p.vx *= 0.4;
          } else {
            p.resting = true;
            p.angle = 0;
          }
        }
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (elapsed < LIFETIME) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
}
