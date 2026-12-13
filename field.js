// dot pear mark + typing tagline for the landing page
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- typing tagline ---------- */
  const typed = document.getElementById("typed");
  const phrases = ["Student", "Roblox developer", "Ex-YouTuber"];
  if (typed && !reduceMotion) {
    let pi = 0, ci = phrases[0].length, deleting = true;
    const tick = () => {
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

  /* ---------- dot pear ---------- */
  const canvas = document.getElementById("pear");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.width = W + "px"; canvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const GAP = 6;
  const DOT = 2.5;
  const RADIUS = 40;   // cursor influence
  const PUSH = 10;     // max displacement

  // pear outline as a signed distance field: two circles blended together
  const circle = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r;
  const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  const inPear = (x, y) =>
    smin(circle(x, y, 66, 124, 46), circle(x, y, 70, 60, 21), 26) < 0;
  const inStem = (x, y) => y > 14 && y < 42 && Math.abs(x - (71 + (42 - y) * 0.25)) < 2.5;
  // leaf: an ellipse tilted up and to the right of the stem
  const inLeaf = (x, y) => {
    const a = -0.5, dx = x - 92, dy = y - 26;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    return (u * u) / (15 * 15) + (v * v) / (6 * 6) < 1;
  };

  const dots = [];
  for (let y = GAP / 2; y < H; y += GAP) {
    for (let x = GAP / 2; x < W; x += GAP) {
      if (inPear(x, y)) dots.push({ bx: x, by: y, x, y, stem: false });
      else if (inStem(x, y) || inLeaf(x, y)) dots.push({ bx: x, by: y, x, y, stem: true });
    }
  }

  const mouse = { x: -999, y: -999 };
  let running = false;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    let moving = false;
    for (const d of dots) {
      let tx = d.bx, ty = d.by, near = 0;
      const dx = d.bx - mouse.x, dy = d.by - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < RADIUS && dist > 0.01) {
        near = 1 - dist / RADIUS;
        tx += (dx / dist) * near * near * PUSH;
        ty += (dy / dist) * near * near * PUSH;
      }
      d.x += (tx - d.x) * 0.2;
      d.y += (ty - d.y) * 0.2;
      if (Math.abs(tx - d.x) > 0.05 || Math.abs(ty - d.y) > 0.05) moving = true;

      ctx.fillStyle = near > 0.05 ? "#8FAEDB" : d.stem ? "#B7C3F3" : "#EEF0F3";
      ctx.globalAlpha = near > 0.05 ? 1 : 0.55;
      ctx.fillRect(d.x - DOT / 2, d.y - DOT / 2, DOT, DOT);
    }
    ctx.globalAlpha = 1;
    // only keep animating while dots are still settling
    running = moving;
    if (running) requestAnimationFrame(draw);
  }

  function kick() {
    if (!running && !reduceMotion) { running = true; requestAnimationFrame(draw); }
  }

  if (!reduceMotion) {
    window.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      kick();
    });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; kick(); });
  }

  draw();
})();
