// One-off: turns ./assets (git-ignored originals) into web-sized files in src/assets and public/video.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';

const A = 'assets', SRC = 'src/assets';
const jpg = async (from, to, w) => {
  await sharp(from).rotate().resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(to);
  console.log(to, Math.round(statSync(to).size / 1024) + 'KB');
};

await jpg(`${A}/photos/personal image.jpeg`, `${SRC}/photos/osama-portrait.jpg`, 1200);
await jpg(`${A}/photos/production image.jpeg`, `${SRC}/photos/osama-on-set.jpg`, 1200);
await jpg(`${A}/media/self brand images/IMG_4281.JPG`, `${SRC}/brand/banner-team.jpg`, 2200);
await jpg(`${A}/media/self brand images/IMG_4176.JPG`, `${SRC}/brand/side-vest.jpg`, 1100);
await jpg(`${A}/media/self brand images/IMG_4164.JPG`, `${SRC}/brand/side-osama.jpg`, 1500);

for (const f of readdirSync(`${A}/media/media work`).filter((f) => f.endsWith('.png'))) {
  const name = path.parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  await jpg(`${A}/media/media work/${f}`, `${SRC}/gallery/${name}.jpg`, 1600);
}

// Video loops (muted, 8s, <=3MB) + poster frames
const vids = { 'AlRayyan_Tower': 12, 'NLFRC_NIRT': 12, 'NQLA': 6 };
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
for (const [v, ss] of Object.entries(vids)) {
  const input = `${A}/media/media work/${v}.mp4`;
  const id = v.toLowerCase().replace(/_/g, '-');
  const vf = 'scale=360:-2,fps=24';
  ff('-ss', ss, '-t', 8, '-i', input, '-an', '-vf', vf, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-row-mt', '1', `public/video/${id}.webm`);
  ff('-ss', ss, '-t', 8, '-i', input, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `public/video/${id}.mp4`);
  ff('-ss', ss + 1, '-i', input, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '3', `${SRC}/reels/${id}.jpg`);
  for (const e of ['webm', 'mp4']) console.log(id, e, Math.round(statSync(`public/video/${id}.${e}`).size / 1024) + 'KB');
}
