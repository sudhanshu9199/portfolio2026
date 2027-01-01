"use client";

import { useEffect, useRef, useState } from "react";
import BrandIcon from "@/components/common/BrandIcon";
import LeafAccent from "@/components/common/LeafAccent";
import { faqData } from "@/data/seoData";
import s from "./FAQSection.module.scss";

function Sculpture({ index }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const selected = useRef(index);

  useEffect(() => {
    selected.current = index;
    scene.current?.select(index);
  }, [index]);

  useEffect(() => {
    const surface = canvas.current;
    let disposed = false;
    let visible = false;
    let loading = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting;
      if (!loading && visible) {
        loading = true;
        const { createSculpture } = await import("./sculpture");
        if (disposed) return;
        scene.current = createSculpture(surface, selected.current);
      }
      scene.current?.play(visible);
    }, { rootMargin: "240px" });
    observer.observe(surface);
    return () => {
      disposed = true;
      observer.disconnect();
      scene.current?.destroy();
      scene.current = null;
    };
  }, []);

  return (
    <div className={s.art} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}

function attract(event) {
  if (event.pointerType !== "mouse") return;
  const button = event.currentTarget;
  const box = button.getBoundingClientRect();
  const dx = event.clientX - box.right + box.height / 2;
  const dy = event.clientY - box.top - box.height / 2;
  const falloff = Math.max(0, 1 - Math.hypot(dx, dy) / 110);
  button.style.setProperty("--mx", dx * falloff * .28 + "px");
  button.style.setProperty("--my", dy * falloff * .28 + "px");
}

export default function FAQSection() {
  const [open, setOpen] = useState(0);
  const section = useRef(null);

  useEffect(() => {
    const el = section.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.entered = "true";
      observer.disconnect();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function moveFocus(event, i) {
    const n = faqData.length;
    const next = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    document.getElementById("faq-question-" + next).focus();
  }

  return (
    <section id="faq" ref={section} aria-labelledby="faqHeading" className={s.faq}>
      <div className={s.inner}>
        <div className={s.intro}>
          <div>
            <p className={s.label}><BrandIcon size="1.95em" circleColor="#161413" semicircleColor="#ff9700" /> FAQ</p>
            <h2 id="faqHeading">Frequently<br />
              <span>Asked.<LeafAccent className={s.leaf} size=".38em" color="#151310" /></span>
            </h2>
          </div>
          <Sculpture index={Math.max(open, 0)} />
        </div>
        <div className={s.list}>
          {faqData.map(({ question, answer }, i) => {
            const active = open === i;
            return (
              <div className={s.item} key={question} data-open={active} style={{ "--i": i }}>
                <h3>
                  <button type="button" id={"faq-question-" + i} aria-expanded={active}
                    aria-controls={"faq-answer-" + i} onClick={() => setOpen(active ? -1 : i)}
                    onPointerMove={attract} onPointerLeave={event => {
                      event.currentTarget.style.removeProperty("--mx");
                      event.currentTarget.style.removeProperty("--my");
                    }} onKeyDown={event => moveFocus(event, i)}>
                    <span className={s.index} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {question}
                    <span className={s.plus} aria-hidden="true" />
                  </button>
                </h3>
                <div className={s.answer} id={"faq-answer-" + i} role="region"
                  aria-labelledby={"faq-question-" + i} aria-hidden={!active}>
                  <div><p>{answer}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
