import { useRef, useState } from "react";
import { poster } from "./catalog";
import s from "./Product.module.scss";

const slices = 7;

// Sample the screen and floating pieces directly from each 1376 x 768 project photo.
function crop(image, [x, y, width, height]) {
  return {
    backgroundImage: `url("${image}")`,
    backgroundSize: `${137600 / width}% ${76800 / height}%`,
    backgroundPosition: `${100 * x / (1376 - width)}% ${100 * y / (768 - height)}%`,
  };
}

// Each slat clips a full-width copy of the same screen, including arbitrary new aspect ratios.
function screen(item) {
  if (item.crop) return crop(item.image, item.crop);
  return {
    backgroundImage: "url(" + JSON.stringify(item.image || poster(item.accent)) + ")",
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

function Face({ item, i, reverse }) {
  return (
    <span className={reverse ? s.back : s.front}>
      <span style={{ ...screen(item), width: slices * 100 + "%", left: -i * 100 + "%" }} />
    </span>
  );
}

function Panels({ previous, project, direction }) {
  return (
    <span className={s.panels} key={project.id}>
      {Array.from({ length: slices }, (_, i) => (
        <span className={s.panel} key={i}
          style={{ "--order": direction > 0 ? slices - 1 - i : i }}>
          <Face item={previous} i={i} />
          <Face item={project} i={i} reverse />
        </span>
      ))}
    </span>
  );
}

function Call({ image }) {
  return (
    <>
      <span className={s.phone} style={crop(image, [1030, 205, 254, 504])} />
      <span className={s.tiles}>
        {[[276,163],[444,163],[444,276]].map(([x,y], i) => (
          <span key={i} style={crop(image,[x,y,162,106])} />
        ))}
        <span className={s.wave}>
          {Array.from({ length: 19 }, (_, i) => (
            <i key={i} style={{ animationDelay: -i * .19 + "s", height: 16 + (i * 29) % 58 + "%" }} />
          ))}
        </span>
      </span>
    </>
  );
}

function Assistant() {
  return (
    <>
      <svg viewBox="0 0 110 110" className={s.star}>
        <defs>
          <radialGradient id="gem" cx=".38" cy=".32" r=".75">
            <stop stopColor="#fff7f1" />
            <stop offset=".27" stopColor="#ecaeff" />
            <stop offset=".66" stopColor="#a95eff" />
            <stop offset="1" stopColor="#5132c7" />
          </radialGradient>
        </defs>
        <path d="M55 2Q61 49 108 55Q61 61 55 108Q49 61 2 55Q49 49 55 2Z"
          fill="url(#gem)" stroke="#ffdcff" strokeWidth="1.5" />
      </svg>
      <span className={s.chat}>
        <span>Summarize our last conversation.</span>
        <span><i /> <i /> <i /></span>
      </span>
    </>
  );
}

function Captions({ image }) {
  return (
    <span className={s.captions}>
      <span style={crop(image,[209,286,294,221])} />
      <span>☕ Two beans, one story.</span>
      <span>#CoffeeAndCompany</span>
    </span>
  );
}

function Highlights({ project }) {
  const labels = project.effect === "deployment"
    ? ["01   Build", "02   Test", "03   Deploy"]
    : project.stack.split(" · ").filter(Boolean);
  return (
    <span className={s.highlights}>
      <span className={s.focusFrame} />
      {(labels.length ? labels : [project.title]).map((label, i) => (
        <span key={i} style={{ "--i": i }}>{label}</span>
      ))}
    </span>
  );
}

export default function Product({ project, previous, direction, step, multiple }) {
  const drag = useRef(null);
  const [expanded, setExpanded] = useState(null);

  function move(event) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    el.style.setProperty("--yaw", (x / rect.width - .5) * 13 + "deg");
    el.style.setProperty("--pitch", (.5 - y / rect.height) * 12 + "deg");
    if (multiple && drag.current?.id === event.pointerId) {
      el.style.setProperty("--drag", Math.max(-55, Math.min(55, (event.clientX - drag.current.x) * .25)) + "px");
    }
  }

  function end(event) {
    if (drag.current?.id !== event.pointerId) return;
    const { x, y } = drag.current;
    drag.current = null;
    event.currentTarget.style.removeProperty("--drag");
    if (event.type !== "pointerup") return;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (multiple && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      setExpanded(null);
      step(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, dy) < 10 && event.pointerType !== "mouse") {
      setExpanded(expanded === project.id ? null : project.id);
    }
  }

  return (
    <button type="button" className={s.stage} data-turning={!!previous} data-multiple={multiple}
      data-expanded={expanded === project.id} aria-pressed={expanded === project.id}
      aria-label={project.title + " interactive preview." + (multiple ? " Swipe or use arrow keys to switch projects." : "")}
      onPointerMove={move}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty("--yaw");
        event.currentTarget.style.removeProperty("--pitch");
      }}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onClick={event => {
        if (event.detail === 0) setExpanded(expanded === project.id ? null : project.id);
      }}>
      <span className={s.rig} aria-hidden="true">
        <span className={s.device}>
          {previous
            ? <Panels key={project.id} previous={previous} project={project} direction={direction} />
            : <span className={s.display} style={screen(project)} />}
        </span>
        <span className={s.accessories} key={project.id}>
          {project.effect === "call" && <Call image={project.image} />}
          {project.effect === "assistant" && <Assistant />}
          {project.effect === "captions" && <Captions image={project.image} />}
          {["generic", "deployment"].includes(project.effect) && <Highlights project={project} />}
        </span>
      </span>
      <span className={s.cursor} aria-hidden="true">{multiple ? "↔" : "+"}</span>
    </button>
  );
}
