// Orthographic model. All four poses share 27 pieces; each piece owns its
// projected basis, extrusion, depth and finish throughout a transition.
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

function gradient(ctx, points, colors) {
  const g = ctx.createLinearGradient(...points);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function ball(ctx, x, y, r) {
  if (r < 0.1) return;
  const g = ctx.createRadialGradient(x - r * .36, y - r * .45, 0, x, y, r);
  ["#fffcd9", "#ffb52a", "#ff8100", "#c13b00", "#ff9e00"].forEach((c,i) => g.addColorStop(i / 4, c));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
  ctx.strokeStyle = "#fff4cfbc";
  ctx.lineWidth = 1;
  ctx.stroke();
}

// A square on the horizontal plane viewed from above. Yaw gives the
// two projected edges. This also positions all 27 cells in cube space.
function pose(mode, i, time, pointer) {
  const p = {
    x: 0, y: 0, z: 0, angle: 0, yaw: .72, pitch: .43,
    w: 0, h: 0, depth: 0, radius: 0, orange: 0, blade: 0, glass: 0,
    pane: 0, seal: 0,
  };
  if (mode === 0) {
    const level = i % 5;
    p.yaw += .15 * sin(time * .8 + level * .32) + pointer.x * .17;
    p.pitch = .36 + .035 * sin(time) + pointer.y * .05;
    p.y = (level - 2) * (68 + 4 * sin(time * 1.6)) - 9;
    p.z = -level;
    p.orange = 1 - level % 2;
    if (i < 5) {
      p.w = p.h = 256;
      p.depth = 26;
      p.radius = 30;
      p.seal = i === 0 ? 1 : 0;
    }
  } else if (mode === 1) {
    const phase = i * tau / 18 + time * .22 + pointer.x * .24;
    p.angle = phase;
    p.yaw = 0;
    p.pitch = 1;
    p.blade = 1;
    p.z = i;
    p.orange = i % 2;
    if (i < 18) {
      p.w = 182 + 7 * sin(phase * 3 + time);
      p.h = 138;
      p.depth = 6;
    }
  } else if (mode === 2) {
    const k = i % 3;
    p.x = (k - 1) * 106 + 10 * sin(time * 1.2 + k);
    p.y = (k - 1) * 48 + 7 * cos(time * 1.4 + k);
    p.z = k;
    p.yaw = .29 + .06 * sin(time + k) + pointer.x * .1;
    p.pitch = .94;
    p.angle = -.04;
    p.orange = 1;
    p.glass = 1;
    if (i < 3) {
      p.w = 246;
      p.h = 248;
      p.depth = 5;
      p.radius = 15;
      p.pane = 1;
    }
  } else {
    const a = i % 3 - 1;
    const b = Math.floor(i / 3) % 3 - 1;
    const c = Math.floor(i / 9) - 1;
    p.yaw += .24 * sin(time * .75) + .2 * pointer.x;
    p.pitch = .45 + .04 * cos(time * .75) + .06 * pointer.y;
    const spacing = 88 + 3 * sin(time * 1.4);
    const distance = b * cos(p.yaw) - a * sin(p.yaw);
    p.x = (a * cos(p.yaw) + b * sin(p.yaw)) * spacing;
    p.y = (distance * p.pitch + c * .9) * spacing - 39;
    p.z = distance - c * .52;
    p.w = p.h = 84;
    p.depth = 75;
    p.radius = 7;
    p.orange = Number((a === 0 && (b === c || b === c + 1)) ||
      (a === -1 && b === 1 && c === 0) || (a === 1 && b === -1 && c === 1));
  }
  return p;
}

function paneDetails(ctx, w, h, time) {
  const left = -w / 2;
  const top = -h / 2;
  ctx.fillStyle = gradient(ctx, [left, top, w / 2, top + 24], ["#ff5900","#ffb322","#ff7100"]);
  ctx.fillRect(left, top, w, 26);
  ctx.fillStyle = "#fff8da";
  for (let j = 0; j < 3; j++) {
    ctx.beginPath();
    ctx.arc(left + 14 + 12 * j, top + 13, 3.3, 0, tau);
    ctx.fill();
  }
  ctx.translate(left + 17, top + 44);
  ctx.fillStyle = gradient(ctx, [100, 20, 198, 134], ["#ffb100", "#ff6300"]);
  ctx.beginPath();
  ctx.arc(137 + 8 * sin(time), 79, 63, 0, tau);
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "#4a2917c0";
  ctx.strokeRect(0, 0, 116, 98);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(116, 98);
  ctx.moveTo(0, 98); ctx.lineTo(116, 0);
  for (let i = 0; i < 5; i++) {
    ctx.moveTo(0, 121 + i * 10);
    ctx.lineTo(i === 4 ? 65 : 108, 121 + i * 10);
  }
  ctx.stroke();
  ctx.strokeRect(136, 137, 72, 24);
}

function brand(ctx) {
  ctx.fillStyle = "#b63a00";
  ctx.beginPath();
  ctx.arc(-23, 0, 17, 0, tau);
  ctx.fill();
  for (const x of [0, 21]) {
    ctx.beginPath();
    ctx.arc(x, 0, 17, -PI / 2, PI / 2);
    ctx.fill();
  }
}

// In local coordinates the slab perimeter bends into a swept turbine fin.
// The same path forms the lit top, bevel and extruded side wall.
function outline(w, h, radius, bend) {
  const path = new Path2D();
  if (bend <= .18) {
    radius *= 1 - bend / .18;
    path.roundRect(-w/2, -h/2, w, h, radius);
  } else {
    bend = (bend - .18) / .82;
    const x = (a,b) => mix(a,b,bend) * w;
    const y = (a,b) => mix(a,b,bend) * h;
    path.moveTo(x(-.5,.26), y(-.5,0));
    path.bezierCurveTo(x(-.2,.34),y(-.5,-.48), x(.2,.84),y(-.5,-.85), x(.5,1),y(-.5,-.35));
    path.bezierCurveTo(x(.5,1.15),y(-.2,.04), x(.5,.91),y(.2,.46), x(.5,.75),y(.5,.61));
    path.bezierCurveTo(x(.2,.72),y(.5,.08), x(-.2,.53),y(.5,-.27), x(-.5,.26),y(.5,.14));
    path.closePath();
  }
  return path;
}

// Keep the material continuous during the morph, even on a second click.
function blendPalette(dark, bright, t) {
  if (t === 0) return dark;
  if (t === 1) return bright;
  return dark.map((hex, i) => {
    const rgb = [1, 3, 5].map(j => mix(
      parseInt(hex.slice(j, j + 2), 16),
      parseInt(bright[i].slice(j, j + 2), 16), t
    ));
    return "#" + rgb.map(channel => Math.round(channel).toString(16).padStart(2, "0")).join("");
  });
}

// A convex slab needs only its base and the strip joining its two
// horizontal extrema. This avoids painting dozens of slices per cube.
function extrude(ctx, path, p, c, s) {
  const { w, h, pitch, glass, depth, radius } = p;
  const shear = s * (1 - glass);
  if (p.blade > .18) {
    for (let dy = depth; dy > 0; dy -= 2) {
      ctx.save();
      ctx.translate(0, dy);
      ctx.transform(c, -s*pitch, shear, c*pitch, 0, 0);
      ctx.fill(path);
      ctx.restore();
    }
    return;
  }
  const r = radius * (1 - p.blade / .18);
  const length = Math.hypot(c, shear);
  const u = w/2 - r + r*c/length;
  const v = h/2 - r + r*shear/length;
  const x = c*u + shear*v;
  const y = (c*v - s*u)*pitch;
  ctx.save();
  ctx.translate(0, depth);
  ctx.transform(c, -s*pitch, shear, c*pitch, 0, 0);
  ctx.fill(path);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-x, -y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + depth);
  ctx.lineTo(-x, -y + depth);
  ctx.closePath();
  ctx.fill();
}

function drawPart(ctx, p, time) {
  if (p.w < 1 || p.h < 1) return;
  const { w, h, blade, orange, glass } = p;
  const path = outline(w, h, p.radius, blade);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const c = cos(p.yaw), s = sin(p.yaw);
  const light = .5 + .5 * cos(p.angle - time * .35);
  const side = blendPalette(
    ["#100f10","#292627","#131113","#090808","#37312e","#100e10","#332f2d"],
    ["#ff7700","#ffb407","#ee5300","#bc3500","#ff9500","#ff6100","#ffd75d"],
    orange
  );
  ctx.fillStyle = gradient(ctx, [-w*.71, 0, w*.71, 0], side);
  ctx.globalAlpha = 1 - .63 * glass;
  extrude(ctx, path, p, c, s);
  ctx.transform(c, -s*p.pitch, s*(1-glass), c*p.pitch, 0, 0);
  const face = blendPalette(
    ["#171617","#4c4540","#211e1d","#393430","#151313"],
    ["#ff6800","#ffa612","#ff7900","#ff8e00","#ff7600"],
    orange
  );
  const fin = blendPalette(
    ["#080809","#443328","#171314","#514943","#0a0809"],
    ["#8b2500","#fa5600","#ffb018","#ff6900","#923006"],
    orange
  );
  const colors = blendPalette(blendPalette(face, fin, blade),
    ["#ffffff","#ffdfaf","#fff4e7","#ffeddf","#ffffff"], glass);
  ctx.fillStyle = gradient(ctx, [
    mix(-.4,.23,blade)*w, mix(-.5,-.11,blade)*h,
    mix(.5,1,blade)*w, mix(.38,.16,blade)*h
  ], colors);
  ctx.globalAlpha = 1 - .35 * glass;
  ctx.fill(path);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = gradient(ctx, [-w*.38, -h*.42, w*.61, h*.38], [
    "#fff7dbc2", blendPalette(["#a99a83"], ["#ffca62"], orange)[0], "#fff8e4", "#643916"
  ]);
  ctx.stroke(path);
  ctx.clip(path);
  const shift = (light - .5) * w;
  ctx.fillStyle = gradient(ctx, [shift - 80,-70,shift + 100,80],
    ["#ffffff00","#ffffff00","#ffffff21","#ffffff04","#ffffff00"]);
  ctx.fillRect(-w, -h, w*2.3, h*2);
  if (p.seal > 0) {
    ctx.globalAlpha = p.seal;
    brand(ctx);
  }
  if (p.pane > 0) {
    ctx.globalAlpha = p.pane;
    paneDetails(ctx, w, h, time);
  }
  ctx.restore();
}

function orbit(ctx, time, strength, front) {
  if (strength < .001) return;
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.scale(strength, strength);
  if (front) ball(ctx, 0, 0, 50 + 3 * sin(time * 2));
  for (const direction of [-1, 1]) {
    ctx.save();
    ctx.rotate(.55 * direction);
    const start = front ? 0 : PI;
    ctx.beginPath();
    ctx.ellipse(0, 0, 263, 90, 0, start, start + PI);
    ctx.strokeStyle = "#da6100c4";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    const t = time * direction * .96 + direction * 2;
    if ((sin(t) > 0) === front) ball(ctx, 263 * cos(t), 90 * sin(t), 10);
    ctx.restore();
  }
  ctx.restore();
}

const duration = 1.08;

export function createSculpture(canvas) {
  const ctx = canvas.getContext("2d");
  const pointer = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let active = 0;
  let time = 0;
  let elapsed = duration;
  let parts = Array.from({ length: 27 }, (_, i) => pose(0, i, 0, pointer));
  let origin = parts;
  let turns = [];
  let core = 0;
  let startCore = 0;
  let visible = false;
  let frame;
  let previous = 0;

  function draw(now) {
    const dt = previous ? Math.min(.065, (now - previous) / 1000) : 0;
    previous = now;
    time += dt;
    elapsed = Math.min(duration, elapsed + dt);
    const follow = 1 - Math.exp(-dt * 5);
    pointer.x = mix(pointer.x, aim.x, follow);
    pointer.y = mix(pointer.y, aim.y, follow);
    const progress = elapsed / duration;
    core = mix(startCore, Number(active === 1), smooth(progress));

    // Interpolate from a snapshot of the last rendered pose, even when the
    // user changes direction halfway through the stagger.
    parts = origin.map((from, i) => {
      const to = pose(active, i, time, pointer);
      if (progress === 1) return to;
      const t = smooth((progress - (i % 7) * .022) / .868);
      const arc = sin(t * PI);
      const angle = (i * 2.4 + t * 1.8);
      to.angle += turns[i];
      for (const key in to) to[key] = mix(from[key], to[key], t);
      to.x += 72 * arc * cos(angle);
      to.y += 54 * arc * sin(angle);
      to.angle += arc * .48;
      // Pull back while the pieces fan out to keep the silhouette in frame.
      to.w *= 1 - .19 * arc;
      to.h *= 1 - .19 * arc;
      return to;
    });

    ctx.setTransform(canvas.width / 600, 0, 0, canvas.height / 500, 0, 0);
    ctx.clearRect(0, 0, 600, 500);
    ctx.save();
    ctx.translate(300, 452);
    ctx.scale(1, .18);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,221);
    shadow.addColorStop(0, "#7e37005e");
    shadow.addColorStop(.54, "#a4550026");
    shadow.addColorStop(1, "#99440000");
    ctx.fillStyle = shadow;
    ctx.fillRect(-222,-222,444,444);
    ctx.restore();
    ctx.translate(300 + pointer.x * 9, 240 + 7 * sin(time * 1.35) + pointer.y * 8);
    orbit(ctx, time, core, false);
    const ordered = parts.slice().sort((a,b) => a.z - b.z);
    for (const part of ordered) drawPart(ctx, part, time);
    // Weave the first fins over the last one at the circular depth seam.
    if (core > .95) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 250, parts[0].angle - 1.23, parts[0].angle + .48);
      ctx.closePath();
      ctx.clip();
      for (const part of parts.slice(0, 6)) drawPart(ctx, part, time);
      ctx.restore();
    }
    orbit(ctx, time, core, true);
    if (visible) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2));
    if (width > 0 && width !== canvas.width) {
      canvas.width = width;
      canvas.height = Math.round(width * 5 / 6);
    }
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    aim.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    aim.y = (event.clientY - rect.top) / rect.height * 2 - 1;
  }
  function reset() { aim.x = aim.y = 0; }

  const sizeObserver = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible) frame = requestAnimationFrame(draw);
  }, { rootMargin: "100px" });
  observer.observe(canvas);
  sizeObserver.observe(canvas);
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerleave", reset);

  return {
    select(index) {
      if (index === active) return;
      active = index;
      origin = parts;
      // Pick a rotation direction once. Recomputing the shortest path every
      // frame would flip a rotating fin as it crosses the half-turn boundary.
      turns = parts.map((part, i) => {
        const destination = pose(active, i, time, pointer);
        return tau * Math.round((part.angle - destination.angle) / tau);
      });
      startCore = core;
      elapsed = 0;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizeObserver.disconnect();
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerleave", reset);
    },
  };
}
