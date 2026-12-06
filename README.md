# Osama Abu Al Rub — portfolio

Single-page portfolio with two connected identities: **DS & AI** (cool, data-driven) and **Zaytouna Production** (cinematic, warm).
Astro + TypeScript (static) · GSAP (ScrollTrigger, SplitText) · Lenis · deployed on Netlify.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview
```

Netlify reads `netlify.toml` (`npm run build` → `dist`).

## Everything is content

All copy and media live in JSON files in `src/content/`. You never need to touch a component.
Image paths are relative to the JSON file (e.g. `"../assets/gallery/my-photo.jpg"`). Fields called `todo` are notes to yourself and are never rendered.

| File | Drives |
|---|---|
| `profile.json` | Name, roles, intro, About text, contact links, portrait |
| `site.json` | Zaytouna intro, banner/side images, counter inputs, Accomplishments |
| `experience.json`, `education.json`, `certifications.json`, `skills.json` | Section 03 and 04 |
| `aiProjects.json` | DS & AI project grid + filter chips |
| `mediaProjects.json` | “Clients & projects” in the Zaytouna sector |
| `reels.json` | Pinned reels strip + lightbox player |
| `gallery.json` | Masonry gallery + lightbox |

Schemas (and validation errors if you mistype something) are in `src/content.config.ts`.

### Add an AI project

1. (Optional) put a cover image in `src/assets/projects/` — without one the card gets a generated node-graph.
2. Add an object to `src/content/aiProjects.json`:

```json
{
  "id": "fraud-detection",
  "title": "Fraud Detection Pipeline",
  "summary": "One or two sentences.",
  "category": "Machine Learning",
  "tags": ["Python", "scikit-learn"],
  "githubUrl": "https://github.com/osamarub22/fraud-detection",
  "liveUrl": "https://example.com/demo",
  "image": "../assets/projects/fraud.jpg",
  "imageAlt": "Describe the image"
}
```

`category` must be one of: `Machine Learning`, `Deep Learning`, `NLP`, `Computer Vision`, `Data Analysis` (these are the filter chips; counts update automatically). `githubUrl` falls back to your GitHub profile; `liveUrl`, `image` are optional.

### Add a reel

Add to `src/content/reels.json`:

```json
{ "id": "reel-10", "title": "Brand film", "client": "Client name",
  "videoUrl": "https://youtu.be/XXXXXXXXXXX",
  "thumbnail": "../assets/reels/brand-film.jpg", "thumbnailAlt": "Frame from the film", "order": 10 }
```

- **YouTube / Vimeo / Instagram**: paste the normal share link. Nothing loads until the visitor clicks (facade); then the embed iframe is created inside the lightbox.
- **Google Drive**: paste the share link — it is converted to `/preview`.
- **Thumbnail**: optional for Instagram (it exposes none) — without it a branded poster is shown.
- **Hover preview**: add `"preview": "my-clip"` and drop `my-clip.webm` + `my-clip.mp4` (6–10 s, muted, ≤3 MB) in `public/video/`. Make them with:
  `ffmpeg -ss 10 -t 8 -i full.mp4 -an -vf scale=360:-2,fps=24 -c:v libvpx-vp9 -b:v 0 -crf 40 public/video/my-clip.webm` (and `-c:v libx264 -crf 30 -pix_fmt yuv420p -movflags +faststart` for the mp4). Never commit full-length videos.

### Add a media project (client)

Add to `src/content/mediaProjects.json` with `title`, `client`, `role`, `description`, `results` (array of strings, can be empty), `links` (`[{ "label": "...", "url": "https://..." }]`), `cover` and `coverAlt`.

### Add a gallery image

1. Resize/export to a ~1600 px JPG into `src/assets/gallery/` (`node scripts/prepare-assets.mjs` shows how the current ones were made).
2. Add to `src/content/gallery.json`:

```json
{ "id": "my-photo", "image": "../assets/gallery/my-photo.jpg", "caption": "What is in the photo", "project": "Client name", "order": 33 }
```

`caption` + `project` become the alt text and the lightbox caption. Astro generates AVIF/WebP at several sizes and lazy-loads them.

## Design system in one paragraph

Shared base typeface **Schibsted Grotesk**, labels in **JetBrains Mono**. DS & AI: ink `#070b12`, cyan `#6fd3e8`, grid + node motifs. Zaytouna (palette from the brand sheet): charcoal `#181914`, olive `#828d54`, pale olive `#b5bd8a`, ivory `#f6f4eb`, film grain, Zaytouna display font (**currently Bodoni Moda as a stand-in — see below**). The hero portrait is split along the same diagonal as the Zaytouna symbol: one half per sector.

## Zaytouna font

The font files were not in `assets/`. `public/fonts/zaytouna-display-*.woff2` are Bodoni Moda placeholders (OFL licence). To use the real font, convert it to woff2 (e.g. `pip install fonttools brotli && fonttools ttLib.woff2 compress Zaytouna.ttf`) and replace those files, keeping the names (or edit the `@font-face` blocks in `src/styles/global.css`). It is used only inside the Zaytouna sector.

## Tooling

- `scripts/extract-logo.py` — extracts the Zaytouna symbol as SVG from the brand PDF.
- `scripts/prepare-assets.mjs` — web-sizes images and builds video loops from `./assets` (git-ignored).
- `scripts/make-brand-files.mjs` — favicon, apple-touch icon and `og.png`.
- `tests/shots.mjs` — screenshots every section at 1440 and 390 px, checks console + horizontal overflow.
- `tests/interactions.mjs` — filters, lightboxes (mouse, keyboard, touch), nav, counters, reduced motion.

```bash
npm run build && npx astro preview --port 4322
node tests/shots.mjs      # screenshots land in shots/
node tests/interactions.mjs
```

See `TODO.md` for open content items.
