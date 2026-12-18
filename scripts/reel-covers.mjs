// Optimizes any reel-01..reel-06 cover found in assets/media/reel-covers (git-ignored) into src/assets/reels/.
// Runs before dev/build. With no folder (e.g. on Netlify) it does nothing and the committed covers are used.
import sharp from 'sharp';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const DIR = 'assets/media/reel-covers';
if (existsSync(DIR)) {
  for (const f of readdirSync(DIR)) {
    const m = /^reel-(\d{2})\.(jpe?g|png|webp)$/i.exec(f);
    if (!m || m[1] === '01' || m[1] === '02') continue; // 01 was a duplicate of NQLA; 02 uses the NLFRC video frame
    const to = `src/assets/reels/reel-${m[1]}.jpg`;
    await sharp(path.join(DIR, f)).rotate().resize({ width: 720, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(to);
    console.log('reel cover', f, '->', to);
  }
}
