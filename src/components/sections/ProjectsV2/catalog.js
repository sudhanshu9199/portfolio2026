// Only these photographs need art direction. Other images use their full frame.
// Changing a project's ID, position or image never requires another preset.
const artwork = {
  "/assets/projects/connectx.jpg": { crop: [112, 94, 837, 467], effect: "call", color: "#ff7700" },
  "/assets/projects/aura-ai.jpg": { crop: [278, 89, 825, 516], effect: "assistant", color: "#be67ff" },
  "/assets/projects/caption-ai.jpg": { crop: [168, 74, 1076, 606], effect: "captions", color: "#ffbc36" },
};

const palette = ["#f49a45", "#f582b8", "#63c4ff", "#b68aff", "#63dec0", "#ff914d"];
const text = value => typeof value === "string" ? value.trim() : "";
const list = value => Array.isArray(value) ? value.map(text).filter(Boolean) : [];
const url = value => /^(?:https?:\/\/|\/(?!\/))/i.test(text(value)) ? text(value) : "";

export const number = value => String(value).padStart(2, "0");

function colorFor(id) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}

export function catalog(records) {
  const ids = new Set();
  return records.filter(row => text(row?.title)).map(row => {
    const fullTitle = text(row.title);
    const title = text(row.shortTitle) || fullTitle.split(" — ")[0] || fullTitle;
    const base = text(String(row.id ?? "")) || fullTitle;
    let id = base;
    for (let suffix = 2; ids.has(id); suffix++) id = base + "-" + suffix;
    ids.add(id);
    const image = url(row.image);
    const preset = artwork[image];
    const accent = /^#[0-9a-f]{6}$/i.test(text(row.accentColor))
      ? row.accentColor.trim() : preset?.color || colorFor(id);
    const tags = list(row.tags);
    const tech = list(row.technologies);
    const tools = tech.length ? tech : tags;
    const description = text(row.description);
    // Prefer a concise title subtitle for long descriptions. The full copy stays in the index.
    const subtitle = fullTitle.split(" — ").slice(1).join(" — ");
    const summary = text(row.summary) ||
      (description.length > 88 && subtitle ? subtitle : description || subtitle);
    const effect = ["deployment", "assistant", "generic"].includes(row.animationType)
      ? row.animationType : preset?.effect || "generic";
    return {
      id, title, fullTitle, description, summary, image, accent, effect,
      crop: preset?.crop,
      stack: tools.slice(0, 3).join(" · "),
      tools: tools.join(" · "),
      liveDemoUrl: url(row.liveDemoUrl),
      githubUrl: url(row.githubUrl),
      search: [fullTitle, title, description, summary, ...tech, ...tags].join(" ").toLowerCase(),
    };
  });
}

// A local poster for text-only entries and image errors. No screenshot required.
export function poster(accent) {
  const lines = Array.from({ length: 26 }, (_, i) =>
    `<ellipse cx="480" cy="285" rx="300" ry="${45 + i * 3}" transform="rotate(${i * 5 - 65} 480 285)"/>`
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="570">
    <rect width="100%" height="100%" fill="#161318"/>
    <g fill="none" stroke="${accent}" stroke-width="3">${lines}</g>
    <circle cx="480" cy="285" r="30" fill="#fff2db"/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
