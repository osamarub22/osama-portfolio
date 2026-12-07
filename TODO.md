# TODO (content that could not be sourced from the CV / LinkedIn)

Nothing below has been invented; each item is left blank or marked in the JSON `todo` fields.

## Needs the owner
- [ ] **Zaytouna wordmark font** — the PDF only has outlines, so Cormorant Garamond is a visual match, not the original. Swap in the real woff2 if you have it (README → Display font).
- [ ] **GitHub repo URLs** for *AI-Powered Task Assignment System* and *Global Weather Data Analysis* (`aiProjects.json`). Until set, their GitHub button links to https://github.com/osamarub22.
- [ ] **Instagram reels play locally — download blocked.** `yt-dlp` (installed) got "Instagram sent an empty media response" for all 6 links (`media links.txt`) without a login, so they still open the Instagram embed in the lightbox (current behavior) and each has a "View on Instagram" link. To switch them to the local player: download the 6 videos yourself (e.g. `yt-dlp --cookies-from-browser <browser> <link>` run by you while logged in as osamarub_), put them in `assets/media/reels-raw/`, compress (H.264 + AAC, 720p max, faststart, ≤10 MB) into `public/media/reels/reel-0N.mp4` + `reel-0N-poster.jpg`, and add `"file"` and `"poster"` to each entry in `reels.json` (see the three local videos).
- [ ] **Instagram reels** (6 links in `reels.json`): titles and client names. Covers are the public Instagram covers (360 px); for sharper ones drop `reel-01.jpg … reel-06.jpg` into `assets/media/reel-covers/` and rebuild (README → Reel covers).
- [x] **Local videos** now play in full with sound (`public/media/videos/*.mp4`, 720p, ≤10 MB each). Titles still come from file names — please confirm:
  - `AlRayyan_Tower.mp4` → "Al Rayyan Tower"
  - `NLFRC_NIRT.mp4` → "NLFRC · NIRT"
  - `NQLA.mp4` → "NQLA"
  Titles were taken from the file names — please confirm.
- [ ] **Client credits** — "Lore Coffee & Desserts" and "Black Wear" were read from the logos in the photos (`mediaProjects.json`). Confirm, then add results and links.
- [ ] **Measurable media results** (views, reach, sales) for `mediaProjects.results` and the Accomplishments section. Counters currently use only verifiable numbers: 2+ years producing, 3 media roles on the CV, and live counts of reels / photos.
- [ ] **Python Programming certificate** — issuer, date and URL (`certifications.json`).
- [ ] **Nahno - منصة نحن** role (Dec 2022 – Aug 2025) has no description on LinkedIn (`experience.json`).
- [ ] **Education extras** (GPA, honours, courses) — not in the CV.
- [ ] **CV vs LinkedIn differences to confirm**: CV lists Abu Nawaf Media and Hashtag Media; LinkedIn lists Null-solution and Nahno. All are shown; Null-solution's "3–5 paying clients" comes from LinkedIn only.
- [ ] **Production URL** — Netlify provides `URL` at build time for canonical/OG tags; set a custom domain in `astro.config.mjs` `site` if you add one.
- [ ] Optional: Instagram profile link for Zaytouna (social icons / contact).
- [ ] **Zaytouna Media (Founder & Producer)** — no start date on the CV or LinkedIn, so the timeline shows "— Present". Add `start` and a description in `experience.json`.
