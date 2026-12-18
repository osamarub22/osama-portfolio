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
| `experience.json`, `education.json`, `skills.json` | Section 03 and 04 |
| `certifications.json` | Kept but not rendered (the DP-900 shows in Accomplishments via `site.json`) |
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

- **YouTube / Vimeo / Google Drive**: paste the normal share link. Nothing loads until the visitor clicks (facade); then the embed iframe is created inside the lightbox.
- **Google Drive**: paste the share link — it is converted to `/preview`.
- **Thumbnail**: optional — without it a branded poster is shown. Instagram reels are not embedded; download them (`pip install -U yt-dlp`), compress, and use `file` + `poster`.
- **Local full video (plays with sound in the lightbox)**: add `"file": "/media/videos/name.mp4"` and `"poster": "/media/videos/name-poster.jpg"` to the entry. Encode from the original with `ffmpeg -i in.mp4 -vf "scale='if(gt(iw,ih),720,-2)':'if(gt(iw,ih),-2,720)'" -c:v libx264 -preset slow -crf 25 -maxrate 1500k -bufsize 3000k -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart out.mp4`. Compressed files may be committed (≤20 MB each, ≤120 MB total); the raw originals in `assets/` never. `"instagram"` adds a small "View on Instagram" link.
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

Two palettes. **Section 05 (Zaytouna)** uses the brand sheet: charcoal `#181914`, olive `#828d54`, pale olive `#b5bd8a`, ivory `#f6f4eb`. **Everything else** (nav, hero, about, education, DS & AI, accomplishments, contact, intro, cursor, lightbox) uses only Basalt `#1d1e1b`, Limestone `#eee9e0`, Sandstone `#d9cdbb` and Petra Oxide `#a8461f` (tokens `--basalt/--limestone/--sandstone/--oxide` in `src/styles/global.css`). Oxide is signal only: kicker rule, the dot after main headings, the active nav underline, the one primary CTA, the active filter chip, key figures on the light section. Oxide on Basalt is 2.84:1, so it is never used as small text on dark. Scrolling into and out of Zaytouna is animated with ScrollTrigger (`.zone-in`, `.zone-out`, section background). Headings, counters and the nav name use **Cormorant Garamond** (upright 500/600/700, exposed as the `Zaytouna` font-family); body text is **Schibsted Grotesk**, labels **JetBrains Mono**, Arabic spans **Noto Sans Arabic**. The hero is one frame split by a single diagonal: personal photo on the DS & AI side, production photo on the Zaytouna side.

## Display font

The Zaytouna wordmark in `Zaytouna JUMP CUT.pdf` is outlined (no font is embedded, `pdffonts` has nothing to list), and the brand sheet's own text is set in a grotesk, not in the wordmark face. By eye the wordmark is a bracketed, moderate-contrast serif in wide capitals with a Garamond-style A, so **Cormorant Garamond** (SIL OFL) is the closest free match; it is a match, not the original. If you have the real font, convert it to woff2 and swap the three `@font-face` blocks in `src/styles/global.css`.

## Reel covers

The Instagram covers (reels 03–06; the NLFRC reel uses a frame of its own video) were fetched from each reel's public `og:image` and are committed as `src/assets/reels/reel-03.jpg … reel-06.jpg` (360 px wide, which is all Instagram serves). To replace one with a sharper image, drop `reel-0N.jpg` (or `.png`/`.webp`) into `assets/media/reel-covers/`; `npm run dev` and `npm run build` run `scripts/reel-covers.mjs` first and optimize it into `src/assets/reels/`. Commit the result, because `assets/` is git-ignored and Netlify never sees it.

## Tooling

- `scripts/extract-logo.py` — extracts the Zaytouna symbol as SVG from the brand PDF.
- `scripts/reel-covers.mjs` — optimizes reel covers from `assets/media/reel-covers/` (runs automatically before dev/build).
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
