# Yashkumar Patel — Portfolio ("Silicon & Oscilloscope")

Personal portfolio for **Yashkumar Patel, Embedded Software & Firmware Engineer**.
React 18 + TypeScript + Vite, hand-written CSS, no UI or animation libraries.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Requires Node 20.19+ or 22.12+.

## Editing content

| What | Where |
| --- | --- |
| Name, title, intro + about text, email, phone, social links, **project GitHub links**, **résumé URL**, **article URL**, canonical site URL, contact-form endpoint | `src/config/site.ts` |
| Experience, projects (case studies, architecture layers, code excerpts), skills, award, publication, education, telemetry bar | `src/data/content.ts` |

Personal details live only in `site.ts`. Components, the SEO metadata in `index.html`
(injected at build time by the `site-meta` plugin in `vite.config.ts`), the résumé
PDF and the social preview image all read from it.

### Updating your résumé

The site does not have an upload button: the résumé is a plain file in the repo.

1. Export your new résumé as a PDF.
2. Rename it to `resume.pdf` and put it in `public/`, replacing the old file.
3. Commit and push. Vercel, Netlify or the GitHub Pages workflow rebuilds the site, and every
   "Download Résumé" button serves the new file. Visitors download it as
   `Yashkumar-Patel-Resume.pdf`; change `resumeFileName` in `site.ts` to rename it.

```bash
cp ~/Downloads/My-New-Resume.pdf public/resume.pdf
git add public/resume.pdf
git commit -m "Update résumé"
git push
```

`npm run assets` only regenerates the social preview image (`public/og-image.png`) and
never touches your résumé. `npm run resume:generate` builds a résumé from the site's data
and **overwrites** `public/resume.pdf`, so only run it if you want that version.
Both need Playwright once: `npm i -D playwright && npx playwright install chromium`.

### Adding a project's GitHub link

Each project has an optional source link in `site.ts`:

```ts
projectRepos: {
  'robotics-brain': '',
  'canfd-driver': 'https://github.com/yashpatel003/your-repo',   // ← paste here
  'le-audio-tester': '',
},
```

While a value is empty, no button is shown. Once filled in, a **View source** button appears on
the project card, in the architecture inspector, and in the terminal's `projects` output.

### Contact form

With no backend configured, the form validates input and then opens the visitor's
own email app with the message pre-filled — the UI says so; it never pretends to
send. To deliver messages directly, set an endpoint that accepts a JSON POST of
`{ name, email, message }` (for example a Formspree form URL), either in
`site.ts` (`contactFormEndpoint`) or as `VITE_CONTACT_FORM_ENDPOINT` at build time
(see `.env.example`).

## Features

- **Telemetry bar** — clickable readouts that jump to the related section, live page uptime.
- **Datasheet Mode** — toggle (top-right, or `datasheet` in the terminal) for a high-contrast,
  print-friendly spec layout. Printing always uses it; there's a *Print / Save PDF* button.
- **Animated hero** — name slides in word by word, title types out, intro fades in, the
  MCU "powers up" (traces draw, then signals flow); a *Now / Building / Published* strip below.
- **Interactive MCU** — switch between NXP MCX N236 and nRF5340 pin-outs.
- **Scroll motion** — progress bar, section titles wipe in, cards and lists cascade in, the
  timeline rail draws as you scroll, CGPA counts up, cursor-following glow on cards.
  All motion is disabled for visitors who prefer reduced motion and in Datasheet Mode.
- **Engineering timeline** — proportional time axis + expandable roles.
- **Case-study inspector** — native `<dialog>` with tabs: interactive architecture,
  implementation, challenges, syntax-highlighted code with copy buttons.
- **Terminal** — `>_ Terminal` button or <kbd>Ctrl</kbd>+<kbd>`</kbd>. Commands:
  `help experience projects skills blog contact education whoami resume datasheet clear exit`;
  history with ↑/↓, Tab completion.
- Skills filter (`grep -i`), copy-email, back-to-top, responsive mobile menu.
- Accessibility: skip link, semantic landmarks, keyboard-operable everything, ARIA tabs/switch/dialog,
  visible focus, `prefers-reduced-motion` respected (canvas renders a static frame).
- Performance: ~74 kB JS gzipped, self-hosted variable fonts, no trackers, animations paused when hidden.

## Deploy

The build uses relative asset paths (`base: './'`), so `dist/` works at a domain root
or a sub-path. Update `siteUrl` in `src/config/site.ts` to the final public URL
so canonical/Open Graph tags are correct.

- **Vercel** — import the repo; `vercel.json` is included (build `npm run build`, output `dist`).
- **Netlify** — import the repo; `netlify.toml` is included.
- **GitHub Pages** — push to `main`, then in *Settings → Pages* set *Source* to **GitHub Actions**.
  `.github/workflows/deploy-pages.yml` builds and publishes `dist/`.

## Structure

```
src/
  config/site.ts        single source of personal info & URLs
  config/runtime.ts     build-time env override for the form endpoint
  data/content.ts       all portfolio content
  components/           one component per section / widget
  hooks/                datasheet mode, active section, reveal, reduced motion
  lib/                  highlighter, scroll & clipboard helpers, datasheet context
  styles/               base · layout · sections · interactive · datasheet(print)
scripts/generate-assets.mjs   résumé PDF + OG image generator
```

## 3D layer

- **Hero board** (`src/components/Chip3D.tsx`): a Three.js PCB + QFP scene. Pick MCX N236 / nRF5340 / ESP32 and the chip spins, re-prints its die and lights that target's buses with moving signal pulses; **Simulate TX** fires a packet along every active bus. Drag to rotate. Colours are read from the CSS tokens (`--cyan`, `--amber`, `--bg-2`, …), so the scene follows the theme. Bus routing, labels and frames live in `src/data/mcu.ts`, shared with the flat SVG fallback.
- Three.js is **lazy-loaded** in its own chunk and only renders while the hero is on screen. The flat SVG schematic is used instead with reduced motion, in Datasheet Mode/print, or when WebGL is unavailable.
- **CSS 3D** (`src/styles/motion.css`, "3D layer"): perspective scroll reveals, pointer tilt on `[data-spotlight]` cards (`useSpotlight`; cards using `useTilt3d`/`.tilt-3d` keep their own tilt), hero depth parallax and scroll recede, a perspective grid floor, and a hinged modal entrance — transform/opacity only, disabled for reduced motion.
