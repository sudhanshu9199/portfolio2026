# Projects V2

- [Homepage](http://localhost:3000/#projects) and both previews share `src/components/sections/ProjectsV2/Showcase.jsx`.
- The original section is intact in `src/components/sections/Projects/`. To restore it, change the Projects import in `src/app/page.js` to `@/components/sections/Projects/Projects` and render `<Projects />`.
- [Portfolio preview](http://localhost:3000/projects-v2) uses the current `projectsData` array.
- [Count lab](http://localhost:3000/projects-v2/lab) adds temporary examples for layout testing. The controls only change local React state.

## Add a project

Add one object to `src/data/projectsData.js`. Its array position determines the display order. Use a unique, stable ID so the same project stays selected when reordered. Place local artwork in `public/assets/projects/`.

```js
{
  id: "release-board",
  title: "Release Board",
  description: "Track a release from the build queue to production.",
  technologies: ["TypeScript", "Redis", "Docker"],
  image: "/assets/projects/release-board.jpg",
  liveDemoUrl: "https://example.com/",
  githubUrl: "https://github.com/your-name/release-board",
}
```

V2 reads every entry with a nonempty title. The existing homepage also uses this file, so keep its original fields when editing existing records. For V2, omit unavailable links to hide their buttons. Omit the image to use the generated poster. Use landscape screenshots for best results.

## Optional display settings

- `shortTitle` overrides the compact name. Otherwise the first part of the title before an em dash is used.
- `summary` overrides the short description. The project index keeps the full description and all technologies.
- `accentColor` accepts a six-digit hex color such as `"#37BCFA"`. The default color follows the project ID.
- `animationType` accepts `"deployment"`, `"assistant"` or `"generic"`. New images default to floating labels. The original three photographs have custom crops and motion tied to their image paths.

## Navigation

With no projects the preview shows an empty state. A single project has a details button without a carousel. Two or three projects share one row. Larger lists scroll horizontally with previous and next controls. Search is available from seven projects and matches titles, descriptions, technologies and tags. Use the keyboard arrows or swipe the image to switch projects.
