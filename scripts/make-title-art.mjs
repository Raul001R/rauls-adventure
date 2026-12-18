// Draws the title screen art (logo, sky, clouds, sparkle) at native pixel size.
// Run: node scripts/make-title-art.mjs
import sharp from "sharp";

const hex = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const NAVY = hex("#182878");
const SHADOW = hex("#506888");

class Canvas {
  constructor(width, height) {
    Object.assign(this, { width, height, data: Buffer.alloc(width * height * 4) });
  }
  set(x, y, [r, g, b]) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.data.set([r, g, b, 255], (y * this.width + x) * 4);
  }
  save(name) {
    const raw = { width: this.width, height: this.height, channels: 4 };
    return sharp(this.data, { raw }).png().toFile(`public/title/${name}.png`);
  }
}

// --- Logo: letters are strokes in a 10x18 box, then tilted and placed one by one. ---
const GLYPHS = {
  R: "M0 18V0H6Q10 0 10 4.5T6 9H0M5 9L10 18",
  A: "M0 18L5 0L10 18M2 12.5H8",
  U: "M0 0V13Q0 18 5 18T10 13V0",
  L: "M0 0V18H9",
  "'": "M1 0V5",
  S: "M10 2Q8 0 5 0Q0 0 0 4.5T5 9T10 13.5T5 18Q2 18 0 16",
  D: "M0 0V18H4Q10 18 10 9T4 0Z",
  V: "M0 0L5 18L10 0",
  E: "M10 0H0V18H10M0 9H8",
  N: "M0 18V0L10 18V0",
  T: "M0 0H10M5 0V18",
};
const LOGO = { width: 160, height: 76 };
// [letter, x, y, scaleX, scaleY, degrees]
const LETTERS = [
  ["R", 25, 7, 1.7, 1.45, -7], ["A", 51, 5, 1.6, 1.35, 4], ["U", 76, 7, 1.6, 1.25, -4],
  ["L", 101, 5, 1.5, 1.35, 5], ["'", 121, 3, 1.5, 1.4, 12], ["S", 129, 8, 1.4, 1.25, 7],
  ["A", 6, 47, 1.05, 1.15, -7], ["D", 24, 45, 1, 1.05, 4], ["V", 40, 47, 1.05, 1, -4],
  ["E", 58, 45, 0.95, 1.1, 3], ["N", 74, 47, 1, 1, -3], ["T", 91, 45, 1, 1.1, 4],
  ["U", 108, 47, 0.95, 1, -4], ["R", 125, 45, 1, 1.1, 3], ["E", 142, 46, 0.95, 1.15, 7],
];

async function letterMask([letter, x, y, sx, sy, angle]) {
  const transform = `translate(${x} ${y}) rotate(${angle} ${5 * sx} ${9 * sy}) scale(${sx} ${sy})`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LOGO.width}" height="${LOGO.height}">
    <path d="${GLYPHS[letter]}" transform="${transform}" fill="none" stroke="#fff" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="square"/></svg>`;
  const { data } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const points = [];
  for (let i = 0; i < LOGO.width * LOGO.height; i++) {
    if (data[i * 4 + 3] > 127) points.push([i % LOGO.width, Math.floor(i / LOGO.width)]);
  }
  return points;
}

function stamp(canvas, points, radius, color, dx = 0, dy = 0) {
  for (const [x, y] of points)
    for (let oy = -radius; oy <= radius; oy++)
      for (let ox = -radius; ox <= radius; ox++)
        if (Math.abs(ox) + Math.abs(oy) < radius * 2 || radius === 0) canvas.set(x + ox + dx, y + oy + dy, color);
}

const logo = new Canvas(LOGO.width, LOGO.height);
const masks = await Promise.all(LETTERS.map(letterMask));
for (const mask of masks) stamp(logo, mask, 2, SHADOW, 1, 4);
for (const mask of masks) stamp(logo, mask, 2, NAVY);
for (const mask of masks) {
  stamp(logo, mask, 1, NAVY);
  const top = Math.min(...mask.map(([, y]) => y));
  const bottom = Math.max(...mask.map(([, y]) => y));
  for (const [x, y] of mask) {
    const t = (y - top) / (bottom - top);
    logo.set(x, y, hex(t < 0.18 ? "#ffe878" : t < 0.68 ? "#f8b820" : "#e88818"));
  }
}
await logo.save("logo");

// --- Sky: ordered dithering between flat blues, tiled sideways. ---
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const SKY = ["#78a8f8", "#98c0f8", "#c0d8f8", "#e8f0f8"].map(hex);
const sky = new Canvas(4, 96);
for (let y = 0; y < sky.height; y++)
  for (let x = 0; x < 4; x++) {
    const level = (y / sky.height) * (SKY.length - 1);
    const base = Math.floor(level);
    sky.set(x, y, SKY[level - base > (BAYER[y % 4][x] + 0.5) / 16 ? base + 1 : base]);
  }
await sky.save("sky");

// --- Clouds: overlapping puffs, lit from the top, wrapping at the tile edge. ---
async function clouds(name, height, puffs, light, shade) {
  const canvas = new Canvas(160, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < canvas.width; x++) {
      let depth = -1;
      for (const [cx, cy, r] of puffs) {
        const dx = Math.min(Math.abs(x - cx), canvas.width - Math.abs(x - cx));
        const reach = r * r - dx * dx;
        if (reach > 0) depth = Math.max(depth, y - (cy - Math.sqrt(reach)));
      }
      if (depth < 0) continue;
      const dithered = depth > 9 && depth < 15 && (x + y) % 2 === 0;
      canvas.set(x, y, hex(dithered || (depth >= 15 && depth < 18) ? shade : light));
    }
  await canvas.save(name);
}
await clouds("clouds-far", 48, [[8, 26, 13], [26, 20, 15], [46, 27, 12], [66, 32, 12], [86, 24, 14], [106, 18, 15], [126, 26, 13], [146, 33, 13]], "#d8e8f8", "#b8d0f0");
await clouds("clouds-near", 40, [[4, 25, 13], [22, 29, 12], [40, 22, 15], [58, 17, 14], [76, 25, 14], [96, 31, 12], [114, 24, 14], [132, 20, 15], [150, 28, 12]], "#f8f8f8", "#c8d8f0");

// --- Sparkle ---
const SPARKLE = ["....o....", "....y....", "...oyo...", "..oywyo..", "oyywwwyyo", "..oywyo..", "...oyo...", "....y....", "....o...."];
const sparkle = new Canvas(9, 9);
const INK = { o: hex("#c88810"), y: hex("#f8e020"), w: hex("#f8f8f8") };
SPARKLE.forEach((row, y) => [...row].forEach((c, x) => INK[c] && sparkle.set(x, y, INK[c])));
await sparkle.save("sparkle");
