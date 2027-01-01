"use client";

import { useEffect, useRef, useState } from "react";
import { Materials } from "./SkillIcon";
import SkillCard from "./SkillCard";
import styles from "./SkillsProficiency.module.scss";

export default function SkillGrid({ skills }) {
  const [active, setActive] = useState(null);
  const grid = useRef(null);

  // On the homepage the grid is below the fold. Start each row as it comes into view.
  useEffect(() => {
    const element = grid.current;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.dataset.entered = "true";
        target.toggleAttribute("data-in-view", isIntersecting);
      }
    });
    observer.observe(element.closest("section"));
    for (const button of element.children) observer.observe(button);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Materials />
      <div ref={grid} className={styles.cardGrid}
        onKeyDown={event => {
          if (event.key === "Escape") setActive(null);
        }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
        }}>
        {skills.map((skill, index) => (
          <SkillCard key={skill.id} skill={skill} index={index}
            open={active === skill.id}
            onToggle={() => setActive(current => current === skill.id ? null : skill.id)}
          />
        ))}
      </div>
    </>
  );
}
