"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.115,
      // Preserve native touch inertia, pinch zoom and horizontal carousel gestures.
      syncTouch: false,
      prevent: node => node.matches("textarea, select"),
      respectReducedMotion: false,
      virtualScroll: () => root.style.overflow !== "hidden" && !document.querySelector("dialog[open]"),
    });

    // Own same-page scrolls before Next's Link handler can jump to the anchor.
    function follow(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey ||
          event.ctrlKey || event.shiftKey || root.style.overflow === "hidden") return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link || link.target || link.hasAttribute("download")) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      lenis.scrollTo(target, {
        duration: 1.15,
        easing: t => t * t * (3 - 2 * t),
        onComplete: () => {
          if (!target.hasAttribute("tabindex")) {
            target.tabIndex = -1;
            target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
          }
          target.focus({ preventScroll: true });
        },
      });
    }

    document.addEventListener("click", follow, true);
    return () => {
      document.removeEventListener("click", follow, true);
      lenis.destroy();
    };
  }, []);
  return null;
}
