// Regenerates PWA/favicon PNG assets from the SVG sources in scripts/.
// Run with: node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");

const iconSvg = readFileSync(path.join(__dirname, "icon-source.svg"));
const maskableSvg = readFileSync(path.join(__dirname, "icon-source-maskable.svg"));

const targets = [
  { src: iconSvg, size: 192, out: "pwa-192x192.png" },
  { src: iconSvg, size: 512, out: "pwa-512x512.png" },
  { src: iconSvg, size: 180, out: "apple-touch-icon.png" },
  { src: iconSvg, size: 32, out: "favicon-32x32.png" },
  { src: iconSvg, size: 16, out: "favicon-16x16.png" },
  { src: maskableSvg, size: 512, out: "maskable-icon-512x512.png" },
];

for (const { src, size, out } of targets) {
  await sharp(src, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(path.join(publicDir, out));
  console.log(`Generated ${out} (${size}x${size})`);
}

console.log("Done.");
