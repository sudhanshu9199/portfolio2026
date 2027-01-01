import s from "./Showcase.module.scss";

// Each filament crosses its neighbors once at the fold. All four poses use
// the same Bézier topology, so the browser can continuously interpolate them.
function curve(offset, sway, lift) {
  const twist = offset * (1 + sway * .16);
  return [
    "M", 120 + offset, 690,
    "C", 345 + offset, 290 - lift * 68,
    537 + twist, 680 + twist + 52 * sway,
    808, 492 + twist * .66 - 33 * lift,
    "C", 1094 - twist, 290 + twist * .21 - lift * 68,
    906 + twist, 80 + twist + sway * 62,
    1320, 12 + twist * 1.5 + lift * 61,
  ].join(" ");
}

const filaments = Array.from({ length: 48 }, (_, i) => {
  const offset = (i - 23.5) * 4.8;
  const rest = curve(offset, 0, 0);
  return {
    d: rest,
    poses: [rest, curve(offset, 1, .7), curve(offset, -.4, 1), curve(offset, -1, -.8), rest].join(";"),
  };
});

export default function Ribbon({ accent }) {
  return (
    <svg viewBox="0 0 1200 600" preserveAspectRatio="none" className={s.ribbon} aria-hidden="true">
      <defs>
        <linearGradient id="thread" gradientUnits="userSpaceOnUse" x1="80" x2="1270" y1="0" y2="0">
          <stop stopColor="#ad3100" />
          <stop offset=".18" stopColor="#fb6700" />
          <stop offset=".28" stopColor="#ffdf8b">
            <animate attributeName="offset" values=".28;.38;.27;.28" dur="6s" repeatCount="indefinite" />
          </stop>
          <stop offset=".45" stopColor="#ff8106" />
          <stop offset=".62" stopColor="#ee4900" />
          <stop offset=".82" stopColor={accent} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <g id="ribbon-lines" fill="none" stroke="url(#thread)">
          {filaments.map(({ d, poses }, i) => (
            <path key={i} d={d} strokeOpacity={.32 + .58 * Math.pow(i / 47, 3)}>
              <animate attributeName="d" values={poses} dur="10s" calcMode="spline"
                keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1" repeatCount="indefinite" />
            </path>
          ))}
        </g>
      </defs>
      <use href="#ribbon-lines" opacity=".33" strokeWidth="6" className={s.halo} />
      <use href="#ribbon-lines" strokeWidth="1.35" />
    </svg>
  );
}
