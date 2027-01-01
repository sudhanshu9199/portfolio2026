import styles from "./SkillCard.module.scss";

// One shared set of metal, enamel and jewel finishes for the nine keys.
const finishes = {
  brass: ["#673301", "#ffedb3", "#bc7106", "#ffcd67", "#673202"],
  pearl: ["#fffdf4", "#fff5df", "#b7a489", "#fffcf6", "#b3976f"],
  amber: ["#fff4ac", "#ffb619", "#ef7200", "#ffc436"],
  blue: ["#d1ffff", "#5de6ff", "#0da6e6", "#76edff"],
  ruby: ["#ffd3a1", "#ff6046", "#e22f22", "#8d201e"],
  violet: ["#efccff", "#b780fb", "#733bd9", "#bd8cff"],
};

export function Materials() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        {Object.entries(finishes).map(([key, colors]) => (
          <linearGradient id={"v2-" + key} key={key} x2="35%" y2="100%">
            {colors.map((color, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="v2-enamel" cx=".32" cy=".14" r=".94">
          <stop stopColor="#484743" />
          <stop offset=".52" stopColor="#201f1e" />
          <stop offset=".88" stopColor="#101010" />
          <stop offset="1" stopColor="#30261d" />
        </radialGradient>
        <radialGradient id="v2-ball" cx=".34" cy=".22" r=".8">
          <stop stopColor="#fffef2" />
          <stop offset=".3" stopColor="#ffd256" />
          <stop offset=".72" stopColor="#f68b05" />
          <stop offset="1" stopColor="#763000" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Leaf() {
  return (
    <g className={styles.leaf} stroke="none">
      <path fill="#174619" d="M60 4 80 26 91 54 88 81 76 99 60 111 41 98 30 80 28 55 37 31Z" />
      <path fill="#a1d842" d="M60 4 37 31 60 48Z" />
      <path fill="#72b72c" d="M37 31 28 55 60 48Z" />
      <path fill="#589320" d="M60 4 80 26 60 48Z" />
      <path fill="#38800c" d="M80 26 91 54 60 48Z" />
      <path fill="#639d12" d="M28 55 60 48 60 73Z" />
      <path fill="#418718" d="M28 55 30 80 60 73Z" />
      <path fill="#285f0d" d="M60 48 91 54 60 73Z" />
      <path fill="#34770e" d="M91 54 88 81 60 73Z" />
      <path fill="#2f6b0b" d="M30 80 60 73 60 94Z" />
      <path fill="#154010" d="M60 73 88 81 60 94Z" />
      <path fill="#497e0d" d="M41 98 30 80 60 94Z" />
      <path fill="#082e09" d="M60 94 88 81 60 111Z" />
      <path fill="#f4ce67" d="M60 4 62 83 61.5 117 58.5 117 59 78Z" />
      <path fill="none" stroke="#ecff95" strokeWidth="1" d="M30 80 28 55 37 31 60 4 80 26M37 31 60 48 80 26M28 55 60 73 91 54" opacity=".55" />
    </g>
  );
}

function Glyph({ id }) {
  switch (id) {
    case "typescript":
      return (
        <g stroke="url(#v2-blue)" strokeWidth="8">
          <path d="M21 43H54M38 43V87" />
          <path className={styles.trace} pathLength="1"
            d="M94 49C83 35 62 41 65 55C68 66 97 60 94 77C92 90 72 92 63 80" />
        </g>
      );
    case "postgres":
      return (
        <g stroke="url(#v2-blue)" strokeWidth="4.5">
          <path d="M27 36V83C27 100 93 100 93 83V36" />
          <path className={styles.trace} pathLength="1" d="M27 52C27 69 93 69 93 52M27 68C27 85 93 85 93 68" />
          <ellipse cx="60" cy="36" rx="33" ry="12" fill="#245777" />
        </g>
      );
    case "redis":
      return (
        <g stroke="url(#v2-ruby)" strokeWidth="2.5">
          {[0, 1, 2].map(i => (
            <g key={i} transform={`translate(0 ${16 - 16 * i})`}>
              <path className={styles.layer} style={{ animationDelay: i * -.18 + "s" }}
                d="M18 56 60 38 102 56V65L60 83 18 65Z" fill="#971d1a" />
              <path className={styles.layer} style={{ animationDelay: i * -.18 + "s" }}
                d="M18 56 60 38 102 56 60 74Z" fill="url(#v2-ruby)" />
            </g>
          ))}

        </g>
      );
    case "docker":
      return (
        <g stroke="none" fill="url(#v2-blue)" className={styles.ship}>
          <path d="M15 61H76Q82 61 86 57Q81 52 85 42Q93 45 95 53Q103 50 108 55Q104 62 94 63Q83 91 49 91Q20 91 15 61Z" />
          {[[23,48],[35,48],[47,48],[59,48],[71,48],[35,36],[47,36],[59,36],[59,24]].map(([x,y]) => (
            <rect key={x + "-" + y} x={x} y={y} width="10" height="10" rx="1" />
          ))}
          <circle cx="33" cy="68" r="2.8" fill="#172839" />
        </g>
      );
    case "socket":
      return (
        <g stroke="url(#v2-pearl)" strokeWidth="4">
          <circle cx="60" cy="60" r="39" className={styles.trace} pathLength="1" />
          <path fill="url(#v2-amber)" stroke="none" className={styles.node}
            d="M39 63 75 29 56 63ZM81 57 45 91 64 57Z" />
        </g>
      );
    case "react":
      return (
        <g className={styles.atom} stroke="url(#v2-blue)" strokeWidth="4">
          {[0,60,120].map(deg => (
            <ellipse key={deg} cx="60" cy="60" rx="46" ry="17" transform={`rotate(${deg} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="7" fill="#66ddff" stroke="none" />
        </g>
      );
    case "mongodb":
      return <Leaf />;
    case "nodejs":
      return (
        <g className={styles.crystal} stroke="none">
          <path stroke="url(#v2-brass)" fill="#151e10" strokeWidth="2" d="M60 1 111 30V90L60 119 9 90V30Z" />
          <path stroke="#bde590" fill="#2d730f" strokeWidth="2" d="M60 11 103 35V85L60 109 17 85V35Z" />
          <path fill="#93d747" d="M60 11 17 35 44 51Z" />
          <path fill="#6bc236" d="M60 11 44 51 84 52Z" />
          <path fill="#4a9e1d" d="M60 11 103 35 84 52Z" />
          <path fill="#2d650e" d="M103 35 103 85 84 52Z" />
          <path fill="#5dad1b" d="M17 35 44 51 60 109Z" />
          <path fill="#478d0e" d="M44 51 84 52 60 109Z" />
          <path fill="#185714" d="M84 52 103 85 60 109Z" />
        </g>
      );
    case "nextjs":
      return <path className={styles.trace} pathLength="1" d="M36 88V31L91 98M82 31V67" strokeWidth="9" />;
    case "express":
      return (
        <>
          <path d="M20 57H53C53 32 19 32 19 57S46 80 52 68M61 40 93 77M62 77 92 40" strokeWidth="3.5" />
          <path className={styles.trace} pathLength="1" d="M24 87Q63 102 96 82" stroke="url(#v2-amber)" strokeWidth="4" />
        </>
      );
    case "redux":
      return (
        <g className={styles.atom} stroke="url(#v2-violet)" strokeWidth="4.5">
          {[0,120,240].map(deg => (
            <g key={deg} transform={`rotate(${deg} 60 60)`}>
              <path d="M83 45C76 13 48 9 39 33Q33 49 53 70" />
              <circle cx="53" cy="70" r="4" fill="#c494ff" />
            </g>
          ))}
        </g>
      );
    case "aiml":
      return (
        <g stroke="url(#v2-amber)" strokeWidth="5">
          <path d="M28 31 60 60 92 31M28 89 60 60 92 89" />
          {[[28,31],[92,31],[28,89],[92,89],[60,60]].map(([x,y], i) => (
            <circle className={styles.node} style={{ animationDelay: i * -.26 + "s" }}
              key={i} cx={x} cy={y} r={i === 4 ? 12 : 9} fill="url(#v2-ball)" stroke="none" />
          ))}
        </g>
      );
    case "git":
      return (
        <>
          <path className={styles.trace} pathLength="1" d="M40 30V89Q40 68 64 61T87 30" strokeWidth="6" />
          {[[40,30],[40,89],[87,30]].map(([x,y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill="#34281a" strokeWidth="5" />
          ))}
        </>
      );
    case "web":
      return (
        <>
          <path className={styles.brackets} d="M37 42 18 60 37 78M83 42 102 60 83 78" />
          <path stroke="url(#v2-amber)" d="M70 29 50 91" />
        </>
      );
  }
}

export function Emblem({ id }) {
  const coin = id !== "mongodb" && id !== "nodejs";
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g id={"key-" + id}>
        {coin && (
          <>
            <circle cx="60" cy="62" r="57" fill="#643a08" />
            <circle cx="60" cy="59" r="57" fill="url(#v2-brass)" />
            <circle cx="60" cy="59" r="55" fill="url(#v2-enamel)" stroke="#362517" />
          </>
        )}
        <g fill="none" stroke="url(#v2-pearl)" strokeWidth="7"
          strokeLinecap="round" strokeLinejoin="round" className={styles.glyph}>
          <Glyph id={id} />
        </g>
      </g>
      <use className={styles.echo} href={"#key-" + id} />
      <use className={styles.echo} href={"#key-" + id} />
    </svg>
  );
}
