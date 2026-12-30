# Kinetic preloader v2

Run `npm run dev` in the portfolio root. Open / and reload for the full 2.3 second intro. The /preloader-v2 route has Replay and Slow motion controls and a separate illustration.

Navbar uses the same SVG as V2 in a square data-preloader-target element. The portfolio-reveal event starts the hero entrance during the panel lift. The counter represents animation progress, independent of network transfer.

V2 always plays, including when the system requests reduced motion. Playback pauses while the tab is hidden.

## Rollback

Change the first import in src/app/page.js to

```js
import Preloader from "@/components/layout/Preloader";
```

The original Preloader.jsx, stylesheet and index.js remain intact. Hero plays immediately when V2 is absent.

## Check playback

- Reload the homepage in a visible tab at desktop and phone widths. Watch the beam, orbit, name, counter and panel sequence.
- Confirm the logo lands inside the navbar, the headline rises, scrolling works and the mobile menu opens.
- Repeat with reduced motion enabled and check the separate preview controls.
