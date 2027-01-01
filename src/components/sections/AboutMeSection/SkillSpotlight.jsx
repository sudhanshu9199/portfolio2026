import styles from "./AboutMeSection.module.scss";

const descriptions = {
  react: "I build interactive interfaces from reusable components.",
  nextjs: "I use server rendering and caching to make pages load faster.",
  nodejs: "I build APIs that connect apps to data and services.",
  aiml: "I connect AI models to the tools people use every day.",
  mongodb: "I shape document models and indexes around how apps use data.",
  git: "I track changes, review code and collaborate through pull requests.",
  fullstack: "I connect the interface, API and database into a working product.",
};

function SymbolArt({ id }) {
  switch (id) {
    case "react":
      return (
        <g className={styles.spin}>
          {[0, 60, 120].map(angle => (
            <ellipse key={angle} rx="90" ry="34" transform={`rotate(${angle})`} />
          ))}
          <circle r="16" fill="url(#core)" strokeWidth="2" />
        </g>
      );
    case "nextjs":
      return (
        <>
          <circle r="76" />
          <path d="M-31 31v-65l82 98M30-34V9" strokeWidth="10" />
          <circle className={styles.spin} cx="76" r="7" fill="#fff4bf" strokeWidth="2" />
        </>
      );
    case "nodejs":
      return (
        <>
          <path d="M0-86 74-43V43L0 86-74 43V-43Z" />
          <path className={styles.draw} d="M-30 34V-34L30 34V-34" strokeWidth="10" pathLength="1" />
        </>
      );
    case "aiml":
      return (
        <g className={styles.breathe}>
          <path d="M-72-40 0-74 72-40V40L0 74-72 40ZM-72-40 72 40M0-74V74M-72 40 72-40" strokeWidth="3" />
          {[[0,-74],[72,-40],[72,40],[0,74],[-72,40],[-72,-40],[0,0]].map(([x,y]) =>
            <circle key={x + ":" + y} cx={x} cy={y} r={x || y ? 9 : 21} strokeWidth="2" fill="url(#core)" />
          )}
        </g>
      );
    case "mongodb":
      return (
        <>
          <path d="M0-85C13-59 90 6 0 69-70 22-35-44 0-85Z" />
          <path className={styles.draw} d="M0 85Q12 32 0-55" pathLength="1" />
        </>
      );
    case "git":
      return (
        <g transform="rotate(-45)">
          <rect x="-60" y="-60" width="120" height="120" rx="12" />
          <path d="M0-60V31M0-24 31 7" />
          {[[0,-24],[0,31],[31,7]].map(([x,y]) =>
            <circle key={y} cx={x} cy={y} r="9" fill="url(#core)" className={styles.breathe} />
          )}
        </g>
      );
    case "fullstack":
      return [0, 1, 2].map(i => (
        <g key={i} transform={`translate(0 ${(i-1)*43})`}>
          <path className={styles.layer} style={{ animationDelay: i * -.3 + "s" }}
            d="M-76 0 0-34 76 0 0 34Z" fill="#401900" />
        </g>
      ));
  }
}

export default function SkillSpotlight({ skill }) {
  return (
    <div className={styles.spotlight}>
      <svg data-skill-art={skill.id} viewBox="-116 -104 232 208" aria-hidden="true">
        <defs>
          <linearGradient id="amber" x1="-65" x2="65" y1="-70" y2="70" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff7200" />
            <stop offset=".28" stopColor="#fff4a2" />
            <stop offset=".48" stopColor="#ff8400" />
            <stop offset=".7" stopColor="#ffce54" />
            <stop offset="1" stopColor="#ff6900" />
          </linearGradient>
          <radialGradient id="core" cx="35%" cy="25%" r="75%">
            <stop stopColor="#fffddd" />
            <stop offset=".5" stopColor="#ffae12" />
            <stop offset="1" stopColor="#f26304" />
          </radialGradient>
        </defs>
        <g className={styles.symbol} stroke="url(#amber)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <SymbolArt id={skill.id} />
        </g>
      </svg>
      <div>
        <h3>{skill.name}</h3>
        <p>{descriptions[skill.id]}</p>
      </div>
    </div>
  );
}
