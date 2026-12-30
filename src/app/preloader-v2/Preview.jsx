"use client";

import Link from "next/link";
import { useState } from "react";
import PreloaderV2, { KineticMark } from "@/components/layout/Preloader/PreloaderV2";
import s from "./Preview.module.scss";

function Sculpture() {
  // Project a tilted ring of overlapping fins, painted back to front.
  const fins = Array.from({ length: 40 }, (_, index) => {
    const t = (index + 0.5) * Math.PI / 20;
    const x = 143 * Math.cos(t);
    const y = 103 * Math.sin(t);
    const scale = 1 + 0.19 * Math.sin(t);
    const angle = Math.atan2(Math.sin(t), 0.72 * Math.cos(t)) * 180 / Math.PI;
    return { index, x, y, angle, scale };
  }).sort((a, b) => Math.round(a.y * 1000) - Math.round(b.y * 1000) || a.index - b.index);

  return (
    <div className={s.sculpture} aria-hidden="true">
      <svg viewBox="-235 -220 470 440">
        <defs>
          <linearGradient id="fin" x1="0" x2="0.7" y1="0" y2="1">
            <stop stopColor="#ffb316" />
            <stop offset=".28" stopColor="#ff8600" />
            <stop offset=".74" stopColor="#cf4b00" />
            <stop offset="1" stopColor="#672000" />
          </linearGradient>
          <linearGradient id="rim" x2="0" y2="1">
            <stop stopColor="#ffce51" /><stop offset="1" stopColor="#b93500" />
          </linearGradient>
        </defs>
        <g transform="rotate(-32)">
          {fins.map(({ index, x, y, angle, scale }) => (
            <ellipse key={index} rx="76" ry="41" fill="url(#fin)" stroke="url(#rim)" strokeWidth="2"
              transform={`translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${(angle + 24).toFixed(3)}) scale(${scale.toFixed(3)})`} />
          ))}
        </g>
      </svg>
    </div>
  );
}

export default function Preview() {
  const [run, setRun] = useState({ id: 0, speed: 1 });
  const [playing, setPlaying] = useState(true);
  function replay(speed) {
    setPlaying(true);
    setRun({ id: run.id + 1, speed });
  }
  return (
    <main className={s.stage}>
      <PreloaderV2 key={run.id} speed={run.speed} onComplete={() => setPlaying(false)} />
      <div inert={playing} className={s.home}>
        <nav>
          <button onClick={() => replay(1)} data-preloader-target="" aria-label="Replay preloader"><KineticMark /></button>
          <Link href="/#projects">Work</Link><Link href="/#about">About</Link><Link href="/#contact">Contact</Link>
        </nav>
        <div className={s.title}>
          <h1>Sudhanshu<br />Ghosh<span>.</span></h1>
          <p>Full Stack Developer + AI Integration</p>
        </div>
        <Sculpture />
        <div className={s.controls}>
          <button onClick={() => replay(1)}>↻ Replay</button>
          <button onClick={() => replay(0.33)}>Slow motion</button>
        </div>
      </div>
    </main>
  );
}
