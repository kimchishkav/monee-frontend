// Builds every app icon from scripts/icon-source.webp (a rounded square on white).
// Run with: node scripts/generate-icons.mjs
import sharp from "sharp";

const { data, info } = await sharp("scripts/icon-source.webp").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
// The picture may carry its own, not quite exact, transparency.
for (let i = 3; i < data.length; i += 4) data[i] = data[i] < 16 ? 0 : data[i] > 240 ? 255 : data[i];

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

/**
 * A square with no empty corners, for phones that cut the corners themselves:
 * the light rim is shaved off and each row's edge colour is carried outwards.
 */
async function fullBleed(rim = 40) {
  const { data: px, info: size } = await sharp(art).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = size;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] === 255;
  const ring = Array.from({ length: 32 }, (_, k) => [
    Math.round(rim * Math.cos((k * Math.PI) / 16)),
    Math.round(rim * Math.sin((k * Math.PI) / 16)),
  ]);
  const rows = [];
  for (let y = 0; y < h; y += 1) {
    const inside = (x) => solid(x, y) && ring.every(([dx, dy]) => solid(x + dx, y + dy));
    let from = 0;
    let to = w - 1;
    while (from < w && !inside(from)) from += 1;
    while (to > from && !inside(to)) to -= 1;
    if (from < w) rows.push({ y, from, to });
  }
  const first = rows[0].y;
  const out = Buffer.alloc(rows.length * w * 3);
  rows.forEach(({ y, from, to }) => {
    for (let x = 0; x < w; x += 1) {
      const source = (y * w + Math.min(Math.max(x, from), to)) * 4;
      px.copy(out, ((y - first) * w + x) * 3, source, source + 3);
    }
  });
  return sharp(out, { raw: { width: w, height: rows.length, channels: 3 } })
    .resize(w, w, { fit: "fill" })
    .png()
    .toBuffer();
}
const square = await fullBleed();

const icon = (file, size, source = art) =>
  sharp(source).resize(size, size, { fit: "contain", background: clear }).png().toFile(`public/${file}`);

// Browser tabs: rounded corners on a transparent background.
await icon("favicon-16x16.png", 16);
await icon("favicon-32x32.png", 32);
await icon("pwa-192x192.png", 192);
await icon("pwa-512x512.png", 512);
// Phones cut the corners themselves and show transparency as black.
await icon("apple-touch-icon.png", 180, square);
await icon("maskable-icon-512x512.png", 512, square);
