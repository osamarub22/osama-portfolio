// Generates favicon + Open Graph image from the extracted symbol. Run: node scripts/make-brand-files.mjs
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
const sym = readFileSync('src/assets/brand/symbol-reversed.svg', 'utf8');
const inner = sym.replace(/^<svg[^>]*>/, '').replace('</svg>', '');
const vb = sym.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const [w, h] = [Number(vb[1]), Number(vb[2])];
const mark = (size, pad) => {
  const s = (size - pad * 2) / h;
  return `<g transform="translate(${(size - w * s) / 2} ${pad}) scale(${s})">${inner}</g>`;
};
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#070b12"/>${mark(64, 10)}</svg>`;
writeFileSync('public/favicon.svg', fav);
await sharp(Buffer.from(fav)).resize(32, 32).png().toFile('public/favicon-32.png');
await sharp(Buffer.from(fav)).resize(180, 180).png().toFile('public/apple-touch-icon.png');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070b12"/><stop offset="1" stop-color="#0c1320"/></linearGradient>
<pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#6fd3e8" stroke-opacity=".12"/></pattern></defs>
<rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#p)"/>
<rect x="760" width="440" height="630" fill="#181914"/>
<g transform="translate(870 150) scale(1.4)">${inner}</g>
<text x="64" y="120" font-family="Consolas, monospace" font-size="22" letter-spacing="3" fill="#6fd3e8">DATA SCIENCE &amp; AI  ·  MEDIA PRODUCTION</text>
<text x="64" y="300" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="96" letter-spacing="-3" fill="#e9eff6">Osama</text>
<text x="64" y="400" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="96" letter-spacing="-3" fill="#e9eff6">Abu Al Rub</text>
<text x="64" y="500" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#9fb0c4">Data systems by day · Zaytouna Production</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile('public/og.png');
