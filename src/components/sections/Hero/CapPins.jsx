import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Star, Laptop, Code } from "./PinArtwork";
import s from "./CapPins.module.scss";

// Pin centers on the original 1230 × 1278 portrait, before object-fit.
const pins = [
  { id: "star", x: 768, y: 132, label: "Hire Me", href: "#contact", Artwork: Star },
  { id: "laptop", x: 756, y: 214, label: "View Projects", href: "#projects", Artwork: Laptop },
  { id: "code", x: 877, y: 282, label: "Explore Skills", href: "#skills", Artwork: Code },
];

function offset(value, space) {
  return value.endsWith("%") ? parseFloat(value) * space / 100 : parseFloat(value);
}

export default function CapPins({ portraitRef }) {
  const layer = useRef(null);
  const [active, setActive] = useState(null);
  const open = active !== null;

  useLayoutEffect(() => {
    const photo = portraitRef.current;
    const root = layer.current;
    const buttons = root.querySelectorAll("button[data-pin]");
    // Match the photo's existing crop, including its negative vertical position.
    const align = () => {
      const [left, top] = getComputedStyle(photo).objectPosition.split(" ");
      const scale = Math.max(photo.offsetWidth / 1230, photo.offsetHeight / 1278);
      const x = photo.offsetLeft + offset(left, photo.offsetWidth - scale * 1230);
      const y = photo.offsetTop + offset(top, photo.offsetHeight - scale * 1278);
      pins.forEach((pin, index) => {
        const button = buttons[index];
        const px = x + pin.x * scale;
        // Keep the touch target inside the crop without painting a second pin.
        const center = Math.min(root.clientWidth - button.offsetWidth / 2, px);
        button.toggleAttribute("data-cropped", center < px);
        button.style.left = center + "px";
        button.style.top = y + pin.y * scale + "px";
      });
      root.style.setProperty("--hint-top", Math.max(12, y + 32) + "px");
      const selected = root.querySelector('[aria-expanded="true"]');
      const panel = root.querySelector("[data-preview]");
      if (!selected || !panel) return;
      const lastPin = buttons[buttons.length - 1].getBoundingClientRect();
      panel.toggleAttribute("data-above", lastPin.bottom > window.innerHeight - panel.offsetHeight - 28);
      const sx = selected.offsetLeft;
      const sy = selected.offsetTop;
      const ex = panel.offsetLeft + panel.offsetWidth / 2;
      const ey = panel.offsetTop + panel.offsetHeight * .4;
      panel.style.setProperty("--dx", sx - ex + "px");
      panel.style.setProperty("--dy", sy - ey + "px");
      root.querySelector("path[data-trail]").setAttribute("d",
        `M${sx} ${sy} Q${(sx + ex) / 2} ${Math.min(sy, ey) - 86} ${ex} ${ey}`);
    };
    const observer = new ResizeObserver(align);
    observer.observe(photo);
    observer.observe(root);
    window.addEventListener("resize", align);
    align();
    return () => {
      window.removeEventListener("resize", align);
      observer.disconnect();
    };
  }, [portraitRef, active]);

  useEffect(() => {
    if (!open) return;
    const root = layer.current;
    const dismissOnScroll = () => {
      const pin = root.querySelector('[aria-expanded="true"]');
      if (!pin) return;
      const rect = pin.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight) setActive(null);
    };
    const dismiss = (event) => {
      if (!layer.current.contains(event.target)) setActive(null);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      layer.current.querySelector('[aria-expanded="true"]')?.focus();
      setActive(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", dismissOnScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", dismissOnScroll);
    };
  }, [open]);

  function tilt(event) {
    const panel = event.currentTarget;
    const rect = panel.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    panel.style.setProperty("--tilt", x * 24 + "deg");
    panel.style.setProperty("--lift", -y * 20 + "deg");
    panel.style.setProperty("--pull", x * 18 + "px");
  }

  const Artwork = active?.Artwork;
  return (
    <div ref={layer} data-pin-layer="" data-pin-open={open ? "" : undefined} className={s.layer}>
      <div className={s.hint} aria-hidden="true">
        <svg viewBox="0 0 90 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M86 3Q63 49 7 27m12 -9L5 27l11 14" />
        </svg>
        Try the pins
      </div>
      {pins.map((pin) => (
        <button
          key={pin.id}
          data-pin={pin.id}
          className={s.pin}
          type="button"
          aria-label={`${pin.label} preview`}
          aria-expanded={active === pin}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setActive(pin);
          }}
          onClick={(event) => {
            setActive(pin);
            if (event.detail === 0) {
              requestAnimationFrame(() => layer.current?.querySelector("[data-preview] a")?.focus());
            }
          }}
        />
      ))}
      {active && (
        <div key={active.id}>
          <svg className={s.trail} aria-hidden="true">
            <path data-trail="" fill="none" stroke="#ff9000" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
          </svg>
          <div data-preview="" className={s.preview} onPointerMove={tilt}
            onPointerLeave={(event) => {
              for (const key of ["--tilt", "--lift", "--pull"]) event.currentTarget.style.removeProperty(key);
            }}>
            <div className={s.float} aria-hidden="true">
              <div className={s.art}><Artwork /></div>
            </div>
            <Link href={active.href} className={s.action} onClick={() => setActive(null)}>
              {active.label} <span aria-hidden="true">↗</span>
            </Link>
            <button type="button" aria-label="Close pin preview" className={s.close}
              onClick={() => setActive(null)}>×</button>
          </div>
        </div>
      )}
    </div>
  );
}
