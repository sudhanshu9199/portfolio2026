"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProjectRail from "./ProjectRail";
import ProjectIndex from "./ProjectIndex";
import { catalog, number } from "./catalog";
import BrandIcon from "@/components/common/BrandIcon";
import LeafAccent from "@/components/common/LeafAccent";
import { projectsData } from "@/data/projectsData";
import Product from "./Product";
import Ribbon from "./Ribbon";
import s from "./Showcase.module.scss";
import { Arrow, Links } from "./ProjectLinks";

function sizeOf(title) {
  return title.length > 24 ? "long" : title.length > 10 ? "medium" : "short";
}

function attract(event) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.translate = (event.clientX - box.x - box.width / 2) * .11 + "px " +
    (event.clientY - box.y - box.height / 2) * .2 + "px";
}

const duration = 1100;

function turn(current, id, direction) {
  if (current.id === id) return { id, direction, from: null, queued: null };
  return { id, direction, from: current.id, queued: null };
}

export default function Showcase({ records = projectsData, embedded = false }) {
  const Container = embedded ? "section" : "main";
  const Heading = embedded ? "h2" : "h1";
  const items = useMemo(() => catalog(records), [records]);
  const [failed, setFailed] = useState(() => new Set());
  const onError = useCallback(image => {
    setFailed(old => old.has(image) ? old : new Set(old).add(image));
  }, []);
  const projects = useMemo(() => items.map(item =>
    failed.has(item.image) ? { ...item, image: "", effect: "generic", crop: null } : item
  ), [items, failed]);

  if (!projects.length) {
    return (
      <Container id="projects" className={s.page}>
        <section className={s.empty}>
          <BrandIcon size={40} circleColor="#fff5e5" semicircleColor="#fe9f0a" />
          <Heading>Featured Projects</Heading>
          <p>New projects are on the way.</p>
        </section>
      </Container>
    );
  }
  return <Carousel projects={projects} onError={onError} embedded={embedded} />;
}

function Carousel({ projects, onError, embedded }) {
  const Container = embedded ? "section" : "main";
  const Heading = embedded ? "h2" : "h1";
  const Title = embedded ? "h3" : "h2";
  const root = useRef(null);
  const [near, setNear] = useState(!embedded);
  useEffect(() => {
    if (!embedded) return;
    const el = root.current;
    const observer = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
    }, { rootMargin: "250px 0px" });
    observer.observe(el);
    const entrance = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.dataset.entered = "true";
        entrance.disconnect();
      }
    });
    entrance.observe(el);
    return () => { observer.disconnect(); entrance.disconnect(); };
  }, [embedded]);
  const dialog = useRef(null);
  const [view, setView] = useState({ id: projects[0].id, from: null, direction: 1, queued: null });
  const byId = useMemo(() => new Map(projects.map((p, i) => [p.id, i])), [projects]);
  const count = projects.length;
  const index = byId.get(view.id) ?? 0;
  const project = projects[index];
  const previous = projects[byId.get(view.from)];

  // Reconcile an edited list, including a deletion in the middle of an animation.
  if (project.id !== view.id || (view.from && !previous)) {
    setView({ id: project.id, from: null, direction: 1, queued: null });
  }

  const navigate = useCallback((delta, destination) => {
    setView(current => {
      const base = byId.get(current.queued?.id) ?? byId.get(current.id) ?? 0;
      const next = destination ?? (base + delta + count) % count;
      const id = projects[next].id;
      const direction = delta || (next > base ? 1 : -1);
      if (current.from) return { ...current, queued: { id, direction } };
      return turn(current, id, direction);
    });
  }, [projects, count, byId]);

  const select = next => navigate(0, next);
  useEffect(() => {
    if (!view.from) return;
    const timer = setTimeout(() => {
      setView(current => {
        const next = current.queued;
        return next && byId.has(next.id)
          ? turn(current, next.id, next.direction)
          : turn(current, current.id, current.direction);
      });
    }, duration);
    return () => clearTimeout(timer);
  }, [view.from, view.id, byId]);

  // Warm only the active artwork and its neighbors. The rail loads thumbnails lazily.
  useEffect(() => {
    if (!near) return;
    const images = new Set([-1, 0, 1].map(d => projects[(index + d + count) % count].image));
    const pending = [];
    for (const src of images) {
      if (!src) continue;
      const image = new Image();
      image.onerror = () => onError(src);
      image.src = src;
      pending.push(image);
    }
    return () => { for (const image of pending) image.onerror = null; };
  }, [near, index, count, projects, onError]);

  useEffect(() => {
    if (!near || count < 2) return;
    function onKey(event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (embedded) {
        const rect = root.current.getBoundingClientRect();
        if (rect.top > innerHeight / 2 || rect.bottom < innerHeight / 2 ||
            (event.target !== document.body && !root.current.contains(event.target))) return;
      }
      if (dialog.current?.open || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.isContentEditable || event.target.closest("input, select, textarea")) return;
      event.preventDefault();
      navigate(event.key === "ArrowRight" ? 1 : -1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, count, embedded, near]);

  const tracks = { "--count": count, "--index": index, "--dir": view.direction, "--accent": project.accent };
  return (
    <Container ref={root} id="projects" className={s.page} style={tracks}
      data-embedded={embedded} data-near={near} data-project={project.id}>
      <section className={s.gallery} aria-label="Featured projects" aria-roledescription="carousel">
        <header className={s.header}>
          <div>
            <p className={s.label}>
              <BrandIcon size={36} circleColor="#fff5e5" semicircleColor="#fe9f0a" />
              Featured Projects
            </p>
            <Heading>Things I’ve <span>Built<LeafAccent size=".5em" className={s.leaf} color="#fff6e8" /></span></Heading>
          </div>
          <button type="button" className={s.all} aria-haspopup="dialog"
            onClick={() => dialog.current.showModal()} onPointerMove={attract}
            onPointerLeave={event => event.currentTarget.style.removeProperty("translate")}>
            {count === 1 ? "Project Details" : "View All Projects"} <span><Arrow straight /></span>
          </button>
        </header>
        <div className={s.scene}>
          {near && <Ribbon accent={project.accent} />}
          <div className={s.copy} aria-live="polite" aria-atomic="true">
            <div className={s.count}>
              <span key={index}>{number(index + 1)}</span> / {number(count)}
            </div>
            <div className={s.titleMask}>
              {previous && <span aria-hidden="true" className={s.outgoing} data-length={sizeOf(previous.title)}>{previous.title}</span>}
              <Title key={project.id} data-length={sizeOf(project.title)} title={project.fullTitle}>{project.title}</Title>
            </div>
            <div key={index} className={s.meta}>
              {project.summary && <p>{project.summary}</p>}
              {project.stack && <div className={s.stack}>{project.stack}</div>}
            </div>
            <Links project={project} />
          </div>
          <Product project={project} previous={previous} direction={view.direction} step={navigate} multiple={count > 1} />
        </div>
        {count > 1 && <ProjectRail key={count} projects={projects} index={index}
          select={select} step={navigate} onError={onError} />}
      </section>
      <ProjectIndex dialog={dialog} projects={projects} select={select} onError={onError} />
    </Container>
  );
}
