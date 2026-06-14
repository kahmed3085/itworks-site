# ItWorks — AI-First Managed Services Website

A modern, animation-rich marketing site for **ItWorks**, powered by **GSAP 3** (ScrollTrigger) and **Three.js** (WebGL hero). Multi-page, fully responsive, accessible, and tuned for lead generation.

**Build-free.** No npm, no bundler, no build step. GSAP and Three.js load from a CDN via native ES-module import maps, so the files deploy to any static host (GitHub Pages, Netlify, etc.) exactly as they are.

> **Why the raw HTML can look "static" for a split second:** the animation lives in JavaScript. Elements ship hidden (`[data-reveal]` → `opacity:0`) and GSAP reveals them on scroll. This needs an **HTTP server** (ES modules + import maps don't run from a `file://` double-click). Use any of the commands below.

---

## Run it locally

Any static server works — pick one:

```bash
# Python (built in on most machines)
python3 -m http.server 5173      # → http://localhost:5173

# Node
npx serve .

# VS Code: right-click index.html → "Open with Live Server"
```

Then open the printed URL. (Internet access is required so GSAP/Three load from the CDN.)

---

## What's in here

```
index.html            Home — immersive Three.js hero, stats, AI agents, services,
                      process, testimonials, CTA
services.html         Six services + four AI agents (Enigma, Alpha, RelyOn, Vela) + toolkit
about.html            Story, founders, values, global presence, approach
case-studies.html     London Heathrow Cars, Operations Automation, Fintech Threat Detection
contact.html          BANT discovery form + book-a-call CTA

css/tokens.css        Brand colours, fonts, spacing, motion — EDIT BRAND HERE
css/base.css          Resets + typography
css/components.css    Nav, footer, buttons, cards, shared blocks
css/pages.css         Page-specific styles (hero, agents, forms, etc.)

js/main.js            Entry point. Loads UI, then animations + 3D hero (fail-safe).
js/ui.js              GSAP-free interactions (nav, mobile menu, FAQ) — always works.
js/three-hero.js      WebGL node-network hero (lazy, perf-guarded, with fallback)
js/animations.js      GSAP scroll reveals, stat counters, magnetic buttons, 3D card tilt
js/contact.js         Discovery-form handling (STUBBED — see below)

favicon.svg           Brand favicon
```

## The animations (what to look for)

- **Three.js hero** — a drifting node/line network (devices + the managed network), with mouse parallax. Lazy-loaded, pauses when off-screen or tab hidden, caps pixel ratio, and falls back to an animated gradient if WebGL is unavailable.
- **Scroll reveals** — headings, cards and sections fade/slide in via GSAP ScrollTrigger; cards cascade with a stagger.
- **Word-by-word hero headline**, **counting stat numbers**, **animated aurora** behind the hero, **parallax** on the terminal.
- **Magnetic buttons** and **3D card tilt** on desktop (pointer-following).
- All motion is wrapped in `gsap.matchMedia()` — **reduced-motion users get instant, no-transform reveals**, and mobile gets lighter staggers (no tilt/magnetic).

---

## Customising

**Brand colours / fonts:** edit `src/css/tokens.css` (`--c-primary`, `--c-secondary`, `--font-display`, etc.). Everything inherits from there.

**Wire up the contact form** (currently front-end only — it just shows a success message):
in `src/js/contact.js`, replace the stubbed submit with your handler, e.g. Formspree:

```js
await fetch("https://formspree.io/f/XXXXXXX", { method: "POST", body: new FormData(form) });
```

**Calendly / booking link:** in `contact.html`, replace the `href="#"` on the
"Book a time directly in our calendar" button with your scheduling URL.

---

## Replace before going live  ([PLACEHOLDER] items)

- **Contact form backend** — currently stubbed (`src/js/contact.js`).
- **Calendly/booking URL** — placeholder `#` in `contact.html`.
- **Testimonials** — James Mitchell, Sarah Rahman, Daniel Kim were carried over from the existing site; confirm they're approved for use.
- **Client logos** in the "Trusted by" marquee are text names — swap for real logo SVGs if you have permission.
- **OG share image** — add a `og:image` meta + image for nicer link previews.

---

## Deploy (GitHub Pages)

`vite.config.js` uses `base: "./"` so the built site works under a Pages subpath.

1. Push this folder to a GitHub repo.
2. `npm run build` → commit the `/dist` folder, **or** use a GitHub Action to build.
3. Settings → Pages → deploy from the branch/folder containing the built site.

Built with care. Motion serves the message — never the other way round.
