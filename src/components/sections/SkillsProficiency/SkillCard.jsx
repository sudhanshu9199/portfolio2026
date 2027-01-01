import { Emblem } from "./SkillIcon";
import styles from "./SkillCard.module.scss";

function tilt(event) {
  if (event.pointerType === "touch") return;
  const button = event.currentTarget;
  const box = button.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  button.style.setProperty("--rx", (0.5 - y) * 12 + "deg");
  button.style.setProperty("--ry", (x - 0.5) * 13 + "deg");
  button.style.setProperty("--light-x", x * 100 + "%");
  button.style.setProperty("--light-y", y * 100 + "%");
}

export default function SkillCard({ skill, index, open, onToggle }) {
  const { id, name, description, level, project, tools, logoId } = skill;
  const contentId = "details-" + id;
  return (
    <button type="button" className={styles.key} aria-expanded={open}
      aria-controls={contentId} aria-label={tools ? `${name}, ${tools}` : name}
      aria-describedby={open ? contentId : undefined}
      data-skill={logoId} data-project={project} style={{ "--order": index }}
      onPointerMove={tilt}
      onClick={event => {
        event.currentTarget.dataset.played = "true";
        onToggle();
      }}>
      <span className={styles.lift}>
        <span className={styles.base} />
        <span className={styles.surface}>
          <span className={styles.number}>{id}</span>
          <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19 19 5M5 5h14v14" />
          </svg>
          <span className={styles.stage} aria-hidden="true">
            <span className={styles.ring} />
            <span className={styles.float}>
              <Emblem id={logoId} />
            </span>
            <span className={styles.ring} />
            <span className={styles.sparks} />
          </span>
          <span className={styles.name}>{name}</span>
          {tools && <span className={styles.tools}>{tools}</span>}
          <span id={contentId} className={styles.details} aria-hidden={!open}>
            <span>{description}</span>
            <span className={styles.badge}>{project || level}</span>
          </span>
          <span className={styles.strip} />
        </span>
      </span>
    </button>
  );
}
