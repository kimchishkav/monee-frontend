// Builds every app icon from scripts/icon-source.webp (a rounded square on white).
// Run with: node scripts/generate-icons.mjs
import sharp from "sharp";

const { data, info } = await sharp("scripts/icon-source.webp").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

// Make the white around the artwork transparent, starting from the edges so
// that light details inside it are left alone.
const isBackground = (i) => Math.min(data[i], data[i + 1], data[i + 2]) > 232;
const queue = [];
const visit = (x, y) => {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const i = (y * width + x) * 4;
  if (data[i + 3] !== 0 && isBackground(i)) {
    data[i + 3] = 0;
    queue.push([x, y]);
  }
};
for (let x = 0; x < width; x += 1) (visit(x, 0), visit(x, height - 1));
for (let y = 0; y < height; y += 1) (visit(0, y), visit(width - 1, y));
while (queue.length) {
  const [x, y] = queue.pop();
  visit(x + 1, y);
  visit(x - 1, y);
  visit(x, y + 1);
  visit(x, y - 1);
}

// The source also has stray specks on the white; keep only the largest shape.
const region = new Int32Array(width * height);
let largest = { id: 0, size: 0 };
for (let start = 0, id = 1; start < width * height; start += 1) {
  if (region[start] || data[start * 4 + 3] === 0) continue;
  const stack = [start];
  region[start] = id;
  let size = 0;
  while (stack.length) {
    const p = stack.pop();
    size += 1;
    const x = p % width;
    for (const n of [p - width, p + width, x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1]) {
      if (n >= 0 && n < width * height && !region[n] && data[n * 4 + 3] !== 0) {
        region[n] = id;
        stack.push(n);
      }
    }
  }
  if (size > largest.size) largest = { id, size };
  id += 1;
}
for (let p = 0; p < width * height; p += 1) if (region[p] !== largest.id) data[p * 4 + 3] = 0;

let [left, top, right, bottom] = [width, height, 0, 0];
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    if (data[(y * width + x) * 4 + 3] === 0) continue;
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
}
const box = { left, top, width: right - left + 1, height: bottom - top + 1 };
console.log("artwork:", box);

const art = await sharp(data, { raw: info }).extract(box).png().toBuffer();
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
// The colour of the artwork's own backdrop, for icons that must be opaque.
const pink = { r: 222, g: 154, b: 186, alpha: 1 };

/** The artwork on a square canvas; `scale` leaves a margin around it. */
async function icon(file, size, { background = clear, scale = 1 } = {}) {
  const inner = Math.round(size * scale);
  const resized = await sharp(art).resize(inner, inner, { fit: "contain", background: clear }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: resized, gravity: "centre" }])
    .png()
    .toFile(`public/${file}`);
}

// Browser tabs: rounded corners on a transparent background.
await icon("favicon-16x16.png", 16);
await icon("favicon-32x32.png", 32);
await icon("pwa-192x192.png", 192);
await icon("pwa-512x512.png", 512);
// Phones cut the corners themselves and show transparency as black.
await icon("apple-touch-icon.png", 180, { background: pink });
await icon("maskable-icon-512x512.png", 512, { background: pink, scale: 0.84 });
