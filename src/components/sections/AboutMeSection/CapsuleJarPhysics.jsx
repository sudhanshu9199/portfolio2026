"use client";

import { useEffect, useRef, useState } from "react";
import { createJarEffects } from "./jarEffects";
import Matter from "matter-js";
import styles from "./AboutMeSection.module.scss";

// The portrait is square. Keep one coordinate system for Matter at every
// viewport size, converting only at the DOM and pointer boundaries.
const SIZE = 500;
const WIDTH = 146;
const HEIGHT = 50;

function pointerPosition(event, container) {
  const rect = container.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * SIZE / rect.width,
    y: (event.clientY - rect.top) * SIZE / rect.height,
  };
}

function transform({ x, y }, angle) {
  // Translation percentages are relative to the pill, not the portrait.
  return `translate3d(${100 * x / WIDTH - 50}%, ${100 * y / HEIGHT - 50}%, 0) rotate(${angle}rad)`;
}

function formation(capsule) {
  return {
    x: parseFloat(capsule.left) * SIZE / 100 + WIDTH / 2,
    y: parseFloat(capsule.top) * SIZE / 100 + HEIGHT / 2,
    angle: parseFloat(capsule.rotate) * Math.PI / 180,
  };
}

export default function CapsuleJarPhysics({ capsules, onSelect, onDrag }) {
  const containerRef = useRef(null);
  const effectsRef = useRef(null);
  const connectorRef = useRef(null);
  const simulation = useRef(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const container = containerRef.current;
    const { Engine, Bodies, Body, Composite, Constraint, Events, Sleeping } = Matter;
    const engine = Engine.create({
      gravity: { x: 0, y: 0, scale: .001 },
      enableSleeping: true,
    });
    const effects = createJarEffects(effectsRef.current, SIZE);
    const walls = [
      [250, 558, 1000, 120], [250, -58, 1000, 120],
      [-58, 250, 120, 1000], [558, 250, 120, 1000],
    ].map(args => Bodies.rectangle(...args, { isStatic: true, restitution: .35 }));
    const bodies = capsules.map(capsule => {
      const start = formation(capsule);
      return Bodies.rectangle(start.x, start.y, WIDTH, HEIGHT, {
        angle: start.angle, chamfer: { radius: HEIGHT / 2 },
        restitution: .35, friction: .35, frictionAir: .015, density: .003,
      });
    });
    Composite.add(engine.world, [...walls, ...bodies]);
    const elements = Array.from(container.querySelectorAll("[data-capsule-id]"));
    const labels = elements.map(element => element.firstElementChild);
    const connector = connectorRef.current;
    let drag = null;
    let reset = null;
    let current = null;
    let frame;
    let previous;
    let accumulator = 0;
    let visible = false;

    function collide({ pairs }) {
      for (const { bodyA, bodyB, collision } of pairs) {
        const speed = Math.hypot(bodyA.velocity.x - bodyB.velocity.x, bodyA.velocity.y - bodyB.velocity.y);
        effects.impact(collision.supports[0], speed);
      }
    }
    Events.on(engine, "collisionStart", collide);

    // Only run the solver while the jar is in view and in motion.
    function start() {
      if (!frame && visible) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function select(index) {
      reset = null;
      if (!current) bodies.forEach(body => Sleeping.set(body, false));
      current = bodies[index];
      engine.gravity.y = 1.25;
      container.dataset.mode = "active";
      setSelected(capsules[index].id);
      onSelect(capsules[index]);
      Sleeping.set(current, false);
      start();
    }

    function grab(index, event) {
      if (event.button !== 0 || drag || !event.isPrimary) return;
      const el = elements[index];
      el.setPointerCapture(event.pointerId);
      select(index);
      const pos = pointerPosition(event, container);
      const constraint = Constraint.create({
        pointA: pos, bodyB: current,
        pointB: { x: pos.x - current.position.x, y: pos.y - current.position.y },
        length: 0, stiffness: .95, damping: .05,
      });
      Composite.add(engine.world, constraint);
      drag = { index, constraint, target: pos, pointer: event.pointerId, last: performance.now(), vx: 0, vy: 0 };
      el.classList.add(styles.isDragging);
      onDrag(true);
    }

    function move(event) {
      if (!drag || drag.pointer !== event.pointerId) return;
      const pos = pointerPosition(event, container);
      const x = Math.max(WIDTH / 2, Math.min(SIZE - WIDTH / 2, pos.x));
      const y = Math.max(HEIGHT / 2, Math.min(SIZE - HEIGHT / 2, pos.y));
      const now = performance.now();
      const dt = Math.max(1, now - drag.last);
      drag.vx = (x - drag.target.x) * 16.67 / dt;
      drag.vy = (y - drag.target.y) * 16.67 / dt;
      drag.last = now;
      drag.target = { x, y };
    }

    function release(event) {
      if (!drag || (event && drag.pointer !== event.pointerId)) return;
      const { index, constraint, last, vx, vy } = drag;
      drag = null;
      Composite.remove(engine.world, constraint);
      elements[index].classList.remove(styles.isDragging);
      onDrag(false);
      if (event?.type === "pointerup" && performance.now() - last < 100) {
        const toss = v => Math.max(-22, Math.min(22, v * .75));
        Body.setVelocity(bodies[index], { x: toss(vx), y: toss(vy) });
      }
    }

    function restore() {
      release();
      current = null;
      accumulator = 0;
      engine.gravity.y = 0;
      connector.removeAttribute("d");
      onSelect(null);
      setSelected(null);
      container.dataset.mode = "reset";
      reset = {
        time: 0,
        origins: bodies.map(body => ({ ...body.position, angle: body.angle })),
      };
      start();
    }

    function returnToFormation(dt) {
      reset.time += dt;
      bodies.forEach((body, i) => {
        const from = reset.origins[i];
        const target = formation(capsules[i]);
        const t = Math.min(1, Math.max(0, (reset.time - i * .038) / .69));
        const ease = t * t * (3 - 2 * t);
        const arc = Math.sin(Math.PI * t);
        const angle = target.angle - from.angle;
        const shortest = Math.atan2(Math.sin(angle), Math.cos(angle));
        Body.setPosition(body, {
          x: from.x + (target.x - from.x) * ease,
          y: Math.max(HEIGHT / 2, from.y + (target.y - from.y) * ease - arc * (65 + i * 4)),
        });
        Body.setAngle(body, from.angle + shortest * ease + .22 * arc * (i % 2 ? 1 : -1));
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      });
      if (reset.time >= .94) {
        reset = null;
        container.dataset.mode = "idle";
      }
    }

    function tick(now) {
      const dt = Math.max(0, Math.min(.08, (now - previous) / 1000));
      previous = now;
      if (reset) {
        returnToFormation(dt);
      } else if (current) {
        accumulator += dt;
        while (accumulator >= 1 / 60) {
          // Avoid teleporting through another pill on a fast pointer jump.
          if (drag) {
            const anchor = drag.constraint.pointA;
            const dx = drag.target.x - anchor.x;
            const dy = drag.target.y - anchor.y;
            const step = Math.min(1, HEIGHT * .8 / Math.hypot(dx, dy));
            anchor.x += dx * step;
            anchor.y += dy * step;
          }
          Engine.update(engine, 1000 / 60);
          accumulator -= 1 / 60;
        }
      }
      bodies.forEach((body, i) => {
        elements[i].style.transform = transform(body.position, body.angle);
        // Capsules are symmetric. Keep their lettering upright after a tumble.
        labels[i].style.rotate = Math.cos(body.angle) < 0 ? "180deg" : "0deg";
      });
      if (drag) {
        const { x, y } = current.position;
        connector.setAttribute("d", `M${x} ${y} Q390 ${Math.min(470, y + 190)} 535 222 T670 126`);
      } else {
        connector.removeAttribute("d");
      }
      effects.render(bodies, current, !!reset, dt);
      if (reset || drag || bodies.some(b => current && !b.isSleeping)) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = null;
        effects.render([], null, false, 0);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && (current || reset)) start();
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = null;
        release();
      }
    });
    observer.observe(container);

    const drop = (id = "nextjs", x = 250, y = 60) => {
      const index = capsules.findIndex(c => c.id === id);
      if (index < 0 || drag) return;
      select(index);
      Body.setPosition(current, { x, y });
      Body.setVelocity(current, { x: 2, y: 0 });
    };
    simulation.current = { grab, move, release, restore, drop };
    window.__triggerCapsuleDrop = drop;
    window.__resetCapsuleJar = restore;
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      Events.off(engine, "collisionStart", collide);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      simulation.current = null;
      delete window.__triggerCapsuleDrop;
      delete window.__resetCapsuleJar;
    };
  }, [capsules, onDrag, onSelect]);

  return (
    <div ref={containerRef} className={styles.physicsJarContainer}
      role="group" aria-label="Skill jar. Drag a skill or press Enter to explore it."
      onPointerMove={event => simulation.current?.move(event)}
      onPointerUp={event => simulation.current?.release(event)}
      onPointerCancel={event => simulation.current?.release(event)}
      onLostPointerCapture={event => simulation.current?.release(event)}>
      <canvas ref={effectsRef} width="800" height="800" className={styles.effects} aria-hidden="true" />
      <svg className={styles.connector} viewBox="0 0 500 500" aria-hidden="true">
        <path ref={connectorRef} />
      </svg>
      {capsules.map((capsule, i) => {
        const initial = formation(capsule);
        return (
          <button key={capsule.id} type="button"
            className={`${styles.capsule} ${styles[capsule.theme]}`}
            style={{
              zIndex: capsule.zIndex,
              width: `${WIDTH / SIZE * 100}%`,
              height: `${HEIGHT / SIZE * 100}%`,
              transform: transform(initial, initial.angle),
              "--delay": `${i * -.39}s`,
            }}
            aria-pressed={selected === capsule.id}
            data-capsule-id={capsule.id}
            onPointerDown={event => simulation.current?.grab(i, event)}
            onClick={event => {
              if (event.detail === 0) simulation.current?.drop(capsule.id, initial.x, initial.y);
            }}>
            <span>{capsule.name}</span>
          </button>
        );
      })}
      <button type="button" className={styles.resetJarBtn} disabled={!selected}
        onClick={() => simulation.current?.restore()} aria-label="Reset capsules">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5" />
        </svg>
        Reset Jar
      </button>
    </div>
  );
}
