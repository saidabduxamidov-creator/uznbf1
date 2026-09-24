/**
 * Generates web-ready brand assets from the original UZNBF logo.
 * The logo itself is never redrawn — it is only masked to its circular
 * form, resized, and placed on neutral backgrounds.
 *
 * Usage: node scripts/generate-brand-assets.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "assets/brand/uznbf-logo-original.jpg";

const circleMask = (size) =>
  Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
  );

async function emblem(size) {
  return sharp(SRC)
    .resize(size, size)
    .composite([{ input: circleMask(size), blend: "dest-in" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

await mkdir("public/brand", { recursive: true });
await mkdir("public/og", { recursive: true });

// Circular emblem (transparent outside the circle) for use on dark surfaces.
await sharp(await emblem(1024)).toFile("public/brand/uznbf-emblem.png");
await sharp(await emblem(1024)).webp({ quality: 90 }).toFile("public/brand/uznbf-emblem.webp");

// Original square logo (white background) for documents / press use.
await sharp(SRC).resize(1200, 1200).jpeg({ quality: 90, mozjpeg: true }).toFile("public/brand/uznbf-logo.jpg");

// App icons (Next.js metadata file conventions).
await sharp(await emblem(512)).toFile("src/app/icon.png");
await sharp(SRC)
  .resize(180, 180)
  .flatten({ background: "#ffffff" })
  .png()
  .toFile("src/app/apple-icon.png");

// Social sharing image — 1200×630, dark federation layout.
const W = 1200;
const H = 630;
const bg = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="light" cx="72%" cy="20%" r="80%">
      <stop offset="0" stop-color="#2a2a2a"/>
      <stop offset="0.55" stop-color="#101010"/>
      <stop offset="1" stop-color="#080808"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#light)"/>
  <g stroke="#ffffff" stroke-opacity="0.07" fill="none">
    <rect x="720" y="-60" width="560" height="560" transform="rotate(0 1000 220)"/>
    <rect x="720" y="-60" width="560" height="560" transform="rotate(45 1000 220)"/>
  </g>
  <rect x="80" y="${H - 86}" width="120" height="4" fill="#0099B5"/>
  <rect x="200" y="${H - 86}" width="24" height="4" fill="#CE1126"/>
  <rect x="224" y="${H - 86}" width="120" height="4" fill="#1EB53A"/>
  <text x="80" y="150" font-family="Inter" font-weight="500" font-size="20" letter-spacing="6" fill="#9a968f">UZNBF.COM</text>
  <text x="80" y="290" font-family="Oswald" font-weight="700" font-size="112" fill="#f3f0ea">UZNBF</text>
  <text x="80" y="370" font-family="Oswald" font-weight="600" font-size="44" fill="#f3f0ea">UZBEKISTAN NATURAL</text>
  <text x="80" y="424" font-family="Oswald" font-weight="600" font-size="44" fill="#f3f0ea">BODYBUILDING FEDERATION</text>
  <text x="80" y="480" font-family="Inter" font-weight="500" font-size="22" fill="#9a968f">Oʻzbekiston tabiiy bodibilding federatsiyasi</text>
</svg>`);

await sharp(bg)
  .composite([{ input: await emblem(360), left: 770, top: 135 }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile("public/og/uznbf-og.jpg");

console.log("Brand assets generated.");
