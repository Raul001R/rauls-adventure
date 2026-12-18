// Rebuilds trainer-pixel.png: a small, hard-edged copy of trainer-sprite.png that
// the browser can scale by whole numbers. Run: node scripts/make-sprite.mjs
import sharp from "sharp";

const SOURCE = "public/sprites/trainer-sprite.png";
const OUTPUT = "public/sprites/trainer-pixel.png";
const CROP = { left: 321, top: 25, right: 908, bottom: 1250 };
// The source's art pixels are about 10-11 px but drift, so sample at half that size.
// Sampling one per art pixel loses details such as the glasses rim.
const CELL = 5.3;
const COLS = Math.round((CROP.right - CROP.left) / CELL);
const ROWS = Math.round((CROP.bottom - CROP.top) / CELL);

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(COLS * ROWS * 4);
const cellW = (CROP.right - CROP.left) / COLS;
const cellH = (CROP.bottom - CROP.top) / ROWS;
const median = (values) => values.sort((a, b) => a - b)[values.length >> 1];

for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    // Only the middle of each cell, to avoid the blurry seams.
    const samples = [];
    for (let y = Math.round(CROP.top + (row + 0.3) * cellH); y < CROP.top + (row + 0.7) * cellH; y++) {
      for (let x = Math.round(CROP.left + (col + 0.3) * cellW); x < CROP.left + (col + 0.7) * cellW; x++) {
        const i = (y * info.width + x) * 4;
        samples.push([data[i], data[i + 1], data[i + 2], data[i + 3]]);
      }
    }
    const opaque = samples.filter((s) => s[3] > 128);
    if (opaque.length * 2 < samples.length) continue;
    const o = (row * COLS + col) * 4;
    for (let c = 0; c < 3; c++) out[o + c] = median(opaque.map((s) => s[c]));
    out[o + 3] = 255;
  }
}

await sharp(out, { raw: { width: COLS, height: ROWS, channels: 4 } }).png().toFile(OUTPUT);
console.log(`${OUTPUT}: ${COLS}x${ROWS}`);
