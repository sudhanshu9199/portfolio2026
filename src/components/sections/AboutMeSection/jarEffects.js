// Particle coordinates use the same square as the Matter bodies.
export function createJarEffects(canvas, size) {
  const ctx = canvas.getContext("2d");
  const particles = [];
  const trails = new Map();
  let lastImpact = 0;

  function impact(point, strength) {
    if (!point || strength < 3 || performance.now() - lastImpact < 70) return;
    lastImpact = performance.now();
    for (let i = 0; i < 9; i++) {
      const angle = 2 * Math.PI * i / 9;
      const speed = 45 + Math.min(strength, 20) * 6 + Math.random() * 80;
      particles.push({
        x: point.x, y: point.y, dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed, life: .42,
      });
    }
  }

  function render(bodies, active, resetting, dt) {
    ctx.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);
    ctx.clearRect(0, 0, size, size);
    if (!bodies.length) {
      trails.clear();
      particles.length = 0;
      return;
    }
    ctx.lineCap = "round";
    ctx.shadowBlur = 6;
    ctx.shadowColor = "#ff8400";
    for (const body of bodies) {
      const points = trails.get(body) || [];
      if (resetting || (body === active && body.speed > .8)) {
        points.push({ ...body.position, life: .36 });
      }
      while (points.length && points[0].life <= 0) points.shift();
      trails.set(body, points);
      ctx.strokeStyle = "#ffe7a5";
      ctx.setLineDash(resetting ? [2, 7] : []);
      if (resetting && points.length) {
        ctx.beginPath();
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineWidth = 2.5;
        ctx.stroke();
        const tip = points[Math.floor(points.length * .35)];
        ctx.save();
        ctx.translate(tip.x, tip.y);
        const scale = Math.min(1, tip.life * 8);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.quadraticCurveTo(1, -1, 7, 0);
        ctx.quadraticCurveTo(1, 1, 0, 9);
        ctx.quadraticCurveTo(-1, 1, -7, 0);
        ctx.quadraticCurveTo(-1, -1, 0, -9);
        ctx.fillStyle = "#fff5bf";
        ctx.fill();
        ctx.restore();
      }
      points.forEach((p, i) => {
        p.life -= dt;
        if (resetting || !i) return;
        const prev = points[i - 1];
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(p.x, p.y);
        ctx.globalAlpha = Math.max(0, p.life / .36);
        ctx.lineWidth = 1 + ctx.globalAlpha * 4;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
    ctx.setLineDash([]);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.dx * dt;
      p.y += p.dy * dt;
      ctx.globalAlpha = p.life / .42;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fff1ab";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.dx * .075, p.y + p.dy * .075);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  return { impact, render };
}
