"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import BrandIcon from "@/components/common/BrandIcon";
import s from "./PreloaderV2.module.scss";

gsap.registerPlugin(useGSAP, Flip);

const digits = Array.from({ length: 11 }, (_, i) => i % 10);

export function KineticMark() {
  return (
    <BrandIcon className={s.icon} size="106%" circleColor="#ff9200"
      semicircleColor="currentColor" />
  );
}

export default function PreloaderV2({ onComplete, speed = 1 }) {
  const root = useRef(null);
  const [done, setDone] = useState(false);

  useGSAP(() => {
    const overlay = root.current;
    const select = gsap.utils.selector(overlay);
    const target = document.querySelector("[data-preloader-target]");
    const mark = select("[data-mark]")[0];
    const wheels = select("[data-wheel]");
    const progress = { value: 0 };
    const previous = document.documentElement.style.overflow;
    const originalVisibility = target?.style.visibility;
    const restore = () => {
      document.documentElement.style.overflow = previous;
      if (target) target.style.visibility = originalVisibility;
    };
    const finish = () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      restore();
      setDone(true);
      onComplete?.();
    };

    overlay.style.animation = "none";
    document.documentElement.style.overflow = "hidden";
    if (target) target.style.visibility = "hidden";

    // Carry to the next column only during the last digit of each decade.
    function roll() {
      const value = progress.value;
      const tens = Math.floor(value / 10);
      const offsets = [Math.max(0, value - 99), (tens % 10) + Math.max(0, value % 10 - 9), value % 10];
      wheels.forEach((wheel, i) => {
        wheel.style.transform = `translateY(${-offsets[i] * 100}%)`;
      });
    }

    const tl = gsap.timeline({ paused: true, onComplete: finish }).timeScale(speed);
    tl.to(progress, { value: 8, duration: 0.4, ease: "power1.in", onUpdate: roll }, 0)
      .to(progress, { value: 72, duration: 0.7, ease: "none", onUpdate: roll }, 0.4)
      .to(progress, { value: 100, duration: 0.49, ease: "power1.out", onUpdate: roll }, 1.1)
      .fromTo("[data-beam]", { xPercent: -105 }, { xPercent: 0, duration: 0.4, ease: "power2.out" }, 0)
      .to("[data-beam]", { autoAlpha: 0, duration: 0.13 }, 0.4)
      .fromTo("[data-spin]", { scale: 0.84, xPercent: 11, yPercent: 20, rotation: -360, autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.04 }, 0.38)
      .to("[data-spin]", { scale: 2.05, xPercent: 0, yPercent: 0, rotation: -12, duration: 0.44, ease: "power2.out" }, 0.4)
      .fromTo("[data-spin] path", { x: 45, y: i => i ? 85 : -85, opacity: 0 },
        { x: 0, y: 0, opacity: 1, stagger: 0.045, duration: 0.43 }, 0.42)
      .fromTo("[data-orbit]", { opacity: 0, rotation: -150, scale: 0.35 },
        { opacity: 1, rotation: 0, scale: 1, duration: 0.42 }, 0.4)
      .to("[data-orbit]", { rotation: 55, scale: 0.48, opacity: 0, duration: 0.26 }, 0.84)
      .to("[data-spin]", { scale: 1, rotation: 0, duration: 0.29, ease: "back.out(1.3)" }, 0.82)
      .to(mark, { y: -0.17 * overlay.clientHeight, duration: 0.29, ease: "power2.inOut" }, 0.85)
      .set("[data-title]", { visibility: "visible" }, 1.07)
      .fromTo("[data-letter]", { yPercent: 110, filter: "blur(7px)" },
        { yPercent: 0, filter: "blur(0px)", duration: 0.29, stagger: 0.017, ease: "power3.out" }, 1.08)
      .fromTo("[data-role]", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.25 }, 1.33)
      .to("[data-copy]", { y: -24, opacity: 0, duration: 0.13 }, 1.7)
      .to("[data-panel]", { yPercent: -101, stagger: 0.025, ease: "power3.inOut", duration: 0.5 }, 1.7);

    if (target && target.offsetWidth) {
      // Measure the destination after scroll locking has settled.
      const fit = Flip.fit(mark, target, { scale: true, getVars: true });
      tl.to(mark, { x: fit.x, y: fit.y, scale: Math.min(fit.scaleX, fit.scaleY),
        color: getComputedStyle(target).color, duration: 0.53, ease: "power3.inOut" }, 1.74);
    } else {
      tl.to(mark, { opacity: 0, duration: 0.2 }, 1.72);
    }
    tl.call(() => {
      overlay.dataset.kineticIntro = "revealing";
      overlay.dispatchEvent(new Event("portfolio-reveal"));
    }, [], 1.92);
    tl.to("[data-spin] circle", { filter: "none", duration: 0.23 }, 2);

    // Preserve the opening frames when the page loads in a background tab.
    const syncPlayback = () => tl.paused(document.hidden);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      restore();
    };
  }, { scope: root });

  if (done) return null;
  return (
    <div ref={root} data-nosnippet="" data-kinetic-intro="playing" className={s.overlay} role="status" aria-label="Loading portfolio">
      <div aria-hidden="true">
        <div className={s.panels}>
          {[0,1,2,3,4].map(i => <div key={i} data-panel="" />)}
        </div>
        <div data-copy="" className={s.edition}>PORTFOLIO ’26</div>
        <div data-beam="" className={s.beam}><i /><i /><i /></div>
        <svg data-orbit="" className={s.orbit} viewBox="-190 -125 380 250" fill="none">
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 1.7}) scale(${1 - i * 0.04})`} opacity={0.14 + i * 0.055}>
              <path d="M-15 -54 C-153 -184 -282 -34 -18 46" stroke="#ff7900" />
              <path d="M15 54 C153 184 282 34 18 -46" stroke="#ffe1ad" />
            </g>
          ))}
        </svg>
        <div data-mark="" className={s.mark}>
          <div data-spin=""><KineticMark /></div>
        </div>
        <div data-copy="" data-title="" className={s.copy}>
          <div className={s.name}>
            {["SUDHANSHU", "GHOSH"].map(word => (
              <span key={word}>{[...word].map((letter, i) =>
                <span data-letter="" key={i}>{letter}</span>)}</span>
            ))}
          </div>
          <div className={s.mask}>
            <div data-role="">FULL STACK DEVELOPER　+　<b>AI INTEGRATION</b></div>
          </div>
        </div>
        <div data-copy="" className={s.counter}>
          {[100, 10, 1].map(place => (
            <span data-wheel="" key={place}>
              {(place === 100 ? ["", 1] : digits).map((n, i) => <span key={i}>{n}</span>)}
            </span>
          ))}%
        </div>
      </div>
    </div>
  );
}

