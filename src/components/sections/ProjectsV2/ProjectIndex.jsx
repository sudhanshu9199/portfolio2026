import { useState } from "react";
import { Links } from "./ProjectLinks";
import { Thumbnail } from "./ProjectRail";
import s from "./Showcase.module.scss";

export default function ProjectIndex({ dialog, projects, select, onError }) {
  const [query, setQuery] = useState("");
  const searchable = projects.length >= 7;
  const term = searchable ? query.toLowerCase().trim() : "";
  const results = projects.filter(p => p.search.includes(term));
  return (
    <dialog ref={dialog} className={s.dialog} aria-labelledby="project-index-title"
      onClose={() => setQuery("")}
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <div className={s.sheet}>
        <div className={s.sheetHead}>
          <h2 id="project-index-title">{projects.length === 1 ? "Project Details" : "All Projects"}</h2>
          <button type="button" aria-label="Close project index" onClick={() => dialog.current.close()}>×</button>
          {searchable && (
            <div className={s.search}>
              <input type="search" placeholder="Search projects or technologies"
                aria-label="Search projects or technologies" value={query}
                onChange={event => {
                  setQuery(event.target.value);
                  dialog.current.scrollTo({ top: 0, behavior: "instant" });
                }} />
              <span role="status">{results.length} / {projects.length}</span>
            </div>
          )}
        </div>
        {!results.length && <p className={s.noMatches}>No matches. Try another project or technology.</p>}
        {results.map(item => (
          <article key={item.id}>
            <button type="button" className={s.pick}
              onClick={() => { dialog.current.close(); select(projects.indexOf(item)); }}>
              <Thumbnail item={item} onError={onError} />
              <span>
                <strong>{item.fullTitle}</strong>
                {item.description || item.summary}
                {item.tools && <small>{item.tools}</small>}
              </span>
            </button>
            <Links project={item} />
          </article>
        ))}
      </div>
    </dialog>
  );
}
