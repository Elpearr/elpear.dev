// interactive dot field + typing tagline for the landing page
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- typing tagline ---------- */
  const typed = document.getElementById("typed");
  const phrases = [
    "student in Ireland",
    "tech nerd",
    "Roblox map builder",
    "ex-YouTuber",
    "making things on the internet",
  ];
  if (typed && !reduceMotion) {
    let pi = 0, ci = phrases[0].length, deleting = true;
    const tick = () => {
      const word = phrases[pi];
      if (deleting) {
        ci--;
        if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; }
      } else {
        ci++;
      }
      typed.textContent = phrases[pi].slice(0, Math.max(ci, 0));
      let delay = deleting ? 35 : 70;
      if (!deleting && ci >= phrases[pi].length) { deleting = true; delay = 1800; }
      if (deleting && ci <= 0) delay = 300;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1800);
  }

  /* ---------- dot field ---------- */
  const canvas = document.getElementById("field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const GAP = 28;
  const RADIUS = 170;       // cursor influence radius
  const PUSH = 22;          // max displacement
  let W, H, cols, rows;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false, lastMove: 0 };
  const ripples = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / GAP) + 1;
    rows = Math.ceil(H / GAP) + 1;
    if (reduceMotion) draw(performance.now());
  }

  window.addEventListener("pointermove", e => {
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (!mouse.active) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.active = true;
    mouse.lastMove = performance.now();
  });
  document.addEventListener("pointerleave", () => { mouse.active = false; });

  window.addEventListener("pointerdown", e => {
    if (e.target.closest("a, button")) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (ripples.length > 6) ripples.shift();
  });

  function draw(now) {
    // when idle, a ghost cursor drifts around so the field never looks dead
    const idle = !mouse.active || now - mouse.lastMove > 4000;
    if (idle && !reduceMotion) {
      const s = now / 1000;
      mouse.tx = W * (0.5 + 0.35 * Math.sin(s * 0.37));
      mouse.ty = H * (0.5 + 0.3 * Math.sin(s * 0.53 + 1));
    }
    mouse.x += (mouse.tx - mouse.x) * (idle ? 0.03 : 0.18);
    mouse.y += (mouse.ty - mouse.y) * (idle ? 0.03 : 0.18);

    ctx.clearRect(0, 0, W, H);
    const t = now / 1000;

    for (let i = 0; i < ripples.length; i++) {
      if (now - ripples[i].t > 1600) { ripples.splice(i, 1); i--; }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = c * GAP + (r % 2 ? GAP / 2 : 0);
        const by = r * GAP;
        let x = bx, y = by, glow = 0;

        if (!reduceMotion) {
          // cursor push
          const dx = bx - mouse.x, dy = by - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < RADIUS && d > 0.01) {
            const f = 1 - d / RADIUS;
            const k = f * f * PUSH;
            x += (dx / d) * k; y += (dy / d) * k;
            glow = Math.max(glow, f);
          }
          // click shockwaves
          for (const rp of ripples) {
            const age = (now - rp.t) / 1000;
            const front = age * 650;
            const rx = bx - rp.x, ry = by - rp.y;
            const rd = Math.hypot(rx, ry);
            const band = 1 - Math.abs(rd - front) / 60;
            if (band > 0 && rd > 0.01) {
              const fade = Math.max(0, 1 - age / 1.6);
              const k = band * 14 * fade;
              x += (rx / rd) * k; y += (ry / rd) * k;
              glow = Math.max(glow, band * fade);
            }
          }
          // gentle breathing so it's alive
          y += Math.sin(t * 1.2 + bx * 0.015 + by * 0.01) * 1.2;
        }

        const size = 1.1 + glow * 2.2;
        if (glow > 0.02) {
          ctx.fillStyle = `rgba(159, 211, 107, ${0.18 + glow * 0.8})`;
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
        }
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  if (!reduceMotion) requestAnimationFrame(draw);
})();
