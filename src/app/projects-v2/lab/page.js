"use client";

import { useState } from "react";
import Link from "next/link";
import { projectsData } from "@/data/projectsData";
import Showcase from "@/components/sections/ProjectsV2/Showcase";
import s from "./Lab.module.scss";

// Synthetic records are isolated to this route. They never enter the portfolio.
const examples = [
  ["Ledger", "fintech-saas", "Track spending and compare monthly trends.", ["TypeScript", "PostgreSQL"]],
  ["Hearth", "bakery-app", "Browse the bakery menu and reserve a pickup.", ["React", "Stripe"]],
  ["Studio Supply", "clothing-store", "Explore the latest collection by color and size.", ["Next.js", "Commerce"]],
  ["Release Board", null, "Follow a release from the build queue to production.", ["Docker", "Redis"]],
  ["Caption Studio", "caption-generator", "Create image captions for different audiences.", ["Gemini", "React"]],
];

function sample(i) {
  const [title, image, description, technologies] = examples[i % examples.length];
  const edition = Math.floor(i / examples.length) + 1;
  return {
    id: "sample-" + i,
    title: edition === 1 ? title : title + " " + edition,
    description,
    technologies,
    image: image ? "/assets/projects/" + image + ".jpg" : undefined,
    animationType: image ? undefined : "deployment",
  };
}

export default function Lab() {
  const [count, setCount] = useState(15);
  const [reverse, setReverse] = useState(false);
  const list = projectsData.slice(0, count);
  while (list.length < count) list.push(sample(list.length - projectsData.length));
  if (reverse) list.reverse();
  return (
    <div className={s.lab}>
      <div className={s.controls}>
        <span>Sample preview</span>
        <div role="group" aria-label="Project count">
          <button disabled={!count} aria-label="Remove one project" onClick={() => setCount(count - 1)}>−</button>
          {[0,1,3,5,9,15].map(n => (
            <button key={n} aria-pressed={count === n} onClick={() => setCount(n)}>{n}</button>
          ))}
          <button aria-label="Add one project" onClick={() => setCount(count + 1)}>+</button>
        </div>
        <button aria-pressed={reverse} disabled={count < 2} onClick={() => setReverse(!reverse)}>Reverse order</button>
        <Link href="/projects-v2">Real projects ↗</Link>
      </div>
      <Showcase records={list} />
    </div>
  );
}
