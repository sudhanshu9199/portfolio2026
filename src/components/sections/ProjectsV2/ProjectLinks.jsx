import s from "./Showcase.module.scss";

export function Arrow({ straight = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={straight ? "M4 12h16m-7-7 7 7-7 7" : "M5 19 19 5M5 5h14v14"} />
    </svg>
  );
}

export function Links({ project }) {
  if (!project.liveDemoUrl && !project.githubUrl) return null;
  return (
    <div className={s.links}>
      {project.liveDemoUrl && <a className={s.demo} href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer"
        aria-label={project.title + " live demo"}>Live Demo <Arrow /></a>}
      {project.githubUrl && <a className={s.repo} href={project.githubUrl} target="_blank" rel="noopener noreferrer"
        aria-label={project.title + " on GitHub"}>GitHub <Arrow /></a>}
    </div>
  );
}
