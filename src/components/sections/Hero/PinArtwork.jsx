import s from "./CapPins.module.scss";

export function Star() {
  return (
    <svg viewBox="0 0 300 220">
      <defs>
        <linearGradient id="pinGold" x2=".45" y2="1">
          <stop stopColor="#fff6b1" />
          <stop offset=".32" stopColor="#ffc834" />
          <stop offset=".74" stopColor="#ff9000" />
          <stop offset="1" stopColor="#ee6500" />
        </linearGradient>
        <path id="pinStar" strokeLinejoin="round" d="M150 31 173 78 225 86 187 123 196 175 150 150 104 175 113 123 75 86 127 78Z" />
      </defs>
      <g transform="rotate(-17 150 110)" stroke="#ff9900" fill="none" strokeWidth="2.5">
        <path d="M25 110a125 30 0 0 1 250 0" />
      </g>
      <g className={s.star}>
        <use href="#pinStar" transform="translate(6,8)" fill="#161413" stroke="#161413" strokeWidth="25" />
        <use href="#pinStar" fill="#37251c" stroke="#795943" strokeWidth="21" />
        <use href="#pinStar" fill="url(#pinGold)" stroke="#1d140e" strokeWidth="17" />
        <use href="#pinStar" fill="url(#pinGold)" stroke="#ffde7a" strokeWidth="7" />
        <path d="M86 89 131 82 150 40" stroke="#fff8cc" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <g transform="rotate(-17 150 110)" stroke="#ff9900" fill="none" strokeWidth="3">
        <path d="M25 110a125 30 0 0 0 250 0" />
        <circle r="5" fill="#fff5be">
          <animateMotion dur="3s" repeatCount="indefinite" path="M25 110a125 30 0 0 0 250 0a125 30 0 0 0 -250 0" />
        </circle>
      </g>
      <path className={s.spark} fill="#ff9a00" d="M237 11Q238 32 255 33Q239 34 237 54Q236 35 219 33Q236 32 237 11" />
    </svg>
  );
}

export function Laptop() {
  return (
    <svg viewBox="0 0 300 220">
      <defs>
        <linearGradient id="pinMetal" x2="0.3" y2="1">
          <stop stopColor="white"/><stop offset=".42" stopColor="#b4aca6"/>
          <stop offset=".8" stopColor="#fffaf3"/><stop offset="1" stopColor="#aea69f"/>
        </linearGradient>
        <pattern id="pinKeys" width="13" height="6" patternUnits="userSpaceOnUse">
          <rect width="11" height="5" rx="1.5" fill="#211d1c" />
        </pattern>
      </defs>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${183 - i*20} ${22 + i*36}) rotate(${8-i*12})`}>
          <g className={s.window}>
            <rect width="97" height="76" rx="7" fill="#fff" stroke="#b4a291" />
            <path d="M0 13V7Q0 0 7 0H90Q97 0 97 7V13" fill="#1d1b1a" />
            <path d="M7 7h1m5 0h1m5 0h1" stroke="#ffad00" strokeWidth="3" strokeLinecap="round" />
            <rect x="8" y="20" width="81" height="46" rx="3" fill="#ff9200" />
            <path d="M8 65 34 34 52 55 69 40 89 65" fill="#ffcb4f" />
          </g>
        </g>
      ))}
      <g transform="rotate(-9 128 143)">
        <path d="M54 153H215L257 181Q262 190 251 192H96L54 161Z" fill="#211914"/>
        <path d="M54 153H215L257 181Q259 185 251 186H96Z" fill="url(#pinMetal)" stroke="#948474"/>
        <path d="M76 157H208L232 174H99Z" fill="url(#pinKeys)"/>
        <path d="M145 176H181L190 183H154Z" fill="#c3bdb7" />
        <g className={s.lid}>
          <g transform="skewX(8)">
            <rect x="32" y="40" width="162" height="115" rx="10" fill="url(#pinMetal)" stroke="#948474" strokeWidth="2"/>
            <rect x="39" y="46" width="148" height="101" rx="6" fill="#120f0d"/>
            <g className={s.screen} fill="none" stroke="#ffa300" strokeWidth="1.5">
              {[0,30,60,90,120,150].map((angle) =>
                <ellipse key={angle} cx="113" cy="97" rx="44" ry="19" transform={`rotate(${angle} 113 97)`} />
              )}
            </g>
            <circle cx="113" cy="97" r="8" fill="#ff9d00"/>
          </g>
        </g>
      </g>
    </svg>
  );
}

export function Code() {
  return (
    <div className={s.code}>
      <svg viewBox="0 0 300 220">
        <ellipse cx="150" cy="110" rx="137" ry="62" transform="rotate(-14 150 110)" fill="none" stroke="#ff9600" />
        <g transform="rotate(-7 150 110)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M118 81 79 111 118 141M191 81 230 111 191 141M175 63 138 161" stroke="#090807" strokeWidth="32"/>
          <path d="M113 75 74 105 113 135M186 75 225 105 186 135M170 57 133 155" stroke="#423831" strokeWidth="28"/>
          <path d="M113 75 74 105 113 135M186 75 225 105 186 135" stroke="#fff9ed" strokeWidth="15"/>
          <path d="M170 57 133 155" stroke="#ff9900" strokeWidth="19"/>
          <path d="M168 53 131 151" stroke="#ffd564" strokeWidth="4"/>
        </g>
      </svg>
      {["React", "Next.js", "Node.js", "AI / ML"].map((label) => <span key={label}>{label}</span>)}
    </div>
  );
}
