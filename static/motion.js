"use strict";

(() => {
  const canvas = document.querySelector("#motion-layer");
  const context = canvas?.getContext("2d");
  if (!context) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#df658d", "#ffbd69", "#ae8aff", "#ff719e", "#fff0c9"];
  let width = 0, height = 0, frame = 0, running = false;
  let particles = [], bursts = [], rings = [], chapter = 0;
  let lastTime = 0, pointer = null;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    particles = Array.from({ length: Math.min(90, Math.floor(width * height / 11000)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      phase: Math.random() * Math.PI * 2, size: 1 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  function burst(mode) {
    if (reduced.matches) return;
    chapter = mode;
    const x = width / 2, y = height * .43;
    const amount = width < 600 ? 65 : 120;
    for (let i = 0; i < amount; i++) {
      const angle = (i / amount) * Math.PI * 2 + Math.random() * .14;
      const speed = 2 + Math.random() * 10;
      bursts.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 1, decay: .009 + Math.random() * .015,
        size: 1.5 + Math.random() * 4,
        angle, spin: (Math.random() - .5) * .3,
        color: colors[i % colors.length], shape: (i + mode) % 3
      });
    }
    for (let i = 0; i < 3; i++) rings.push({ x, y, radius: 5, delay: i * 7, life: 1, color: colors[(mode + i) % colors.length] });
    bursts = bursts.slice(-360);
    rings = rings.slice(-9);
  }

  function star(x, y, size) {
    context.beginPath();
    for (let j = 0; j < 8; j++) {
      const angle = j * Math.PI / 4 - Math.PI / 2;
      const radius = j % 2 ? size * .27 : size;
      const px = x + Math.cos(angle) * radius, py = y + Math.sin(angle) * radius;
      if (j === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
  }

  function draw(time) {
    if (!running) return;
    const dt = lastTime ? Math.min((time - lastTime) / 16.67, 2) : 1;
    lastTime = time;
    context.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.y -= (.22 + p.size * .16) * dt;
      p.x += Math.sin(time * .0008 + p.phase) * .25 * dt;
      if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
      context.globalAlpha = .12 + (Math.sin(time * .002 + p.phase) + 1) * .13;
      context.fillStyle = p.color;
      star(p.x, p.y, p.size * 1.5);
    }
    for (const r of rings) {
      if (r.delay > 0) { r.delay -= dt; continue; }
      r.radius += (12 + r.radius * .025) * dt;
      r.life -= .025 * dt;
      context.globalAlpha = Math.max(0, r.life) * .42;
      context.strokeStyle = r.color;
      context.lineWidth = 1 + r.life * 3;
      context.beginPath();
      context.ellipse(r.x, r.y, r.radius, r.radius * (.45 + chapter * .09), 0, 0, Math.PI * 2);
      context.stroke();
    }
    rings = rings.filter(r => r.life > 0);
    for (const p of bursts) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(.985, dt); p.vy = p.vy * Math.pow(.985, dt) + .035 * dt;
      p.life -= p.decay * dt; p.angle += p.spin * dt;
      context.globalAlpha = Math.max(0, p.life) * .8;
      context.fillStyle = p.color;
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.angle);
      if (p.shape === 0) star(0, 0, p.size * 1.6);
      else if (p.shape === 1) context.fillRect(-p.size / 2, -p.size / 2, p.size * 1.8, p.size * .65);
      else {
        context.beginPath();
        context.arc(0, 0, p.size * .65, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
    bursts = bursts.filter(p => p.life > 0);
    if (pointer) {
      context.globalAlpha = .22;
      context.fillStyle = colors[2];
      star(pointer.x, pointer.y, 5 + Math.sin(time * .006) * 2);
    }
    context.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    running = !reduced.matches && !document.hidden;
    lastTime = 0;
    if (running) frame = requestAnimationFrame(draw);
    else context.clearRect(0, 0, width, height);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", event => { pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; });
  document.addEventListener("chapter-motion", event => burst(event.detail.chapter));
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  resize();
  sync();
  if (document.querySelector('[data-motion-page="studio"]')) burst(2);
})();
