import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { number, poster } from "./catalog";
import s from "./Showcase.module.scss";

export function Thumbnail({ item, onError }) {
  return (
    <Image src={item.image || poster(item.accent)} alt="" unoptimized width={140} height={80}
      loading="lazy" onError={() => item.image && onError(item.image)} />
  );
}

export default function ProjectRail({ projects, index, select, step, onError }) {
  const rail = useRef(null);
  const overflow = projects.length > 3;

  const mounted = useRef(false);
  useLayoutEffect(() => {
    if (!overflow) return;
    const el = rail.current;
    const active = el.children[index];
    const center = behavior => {
      el.scrollTo({ left: active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2, behavior });
    };
    center(mounted.current ? "smooth" : "instant");
    mounted.current = true;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width !== el.clientWidth) {
        width = el.clientWidth;
        center("instant");
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, overflow]);

  useLayoutEffect(() => {
    const el = rail.current;
    if (el.contains(document.activeElement)) {
      el.children[index].focus({ preventScroll: true });
    }
  }, [index]);

  return (
    <nav className={s.rail} data-overflow={overflow} aria-label="Choose a project">
      {overflow && (
        <button type="button" aria-label="Previous project" className={s.skip} onClick={() => step(-1)}>←</button>
      )}
      <div ref={rail} className={s.nav}>
        {projects.map((item, i) => (
          <button key={item.id} type="button" aria-current={i === index ? "true" : undefined}
            aria-label={number(i + 1) + " " + item.fullTitle} title={item.fullTitle}
            onClick={() => select(i)}>
            <Thumbnail item={item} onError={onError} />
            <span className={s.navLabel}>
              <span>{number(i + 1)}</span><strong>{item.title}</strong>
            </span>
          </button>
        ))}
      </div>
      {overflow && (
        <button type="button" aria-label="Next project" className={s.skip} onClick={() => step(1)}>→</button>
      )}
    </nav>
  );
}
