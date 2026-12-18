// Draws the link preview image and the browser tab icon from the title screen art.
// Run: node scripts/make-og-image.mjs
import sharp from "sharp";

const [WIDTH, HEIGHT] = [1200, 630];
const PX = 4; // size of one art pixel

const GLYPHS = {
  A: "01110 10001 10001 11111 10001 10001 10001", C: "01111 10000 10000 10000 10000 10000 01111",
  D: "11110 10001 10001 10001 10001 10001 11110", E: "11111 10000 10000 11110 10000 10000 11111",
  F: "11111 10000 10000 11110 10000 10000 10000", G: "01111 10000 10000 10011 10001 10001 01111",
  I: "11111 00100 00100 00100 00100 00100 11111", L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001", N: "10001 11001 10101 10011 10001 10001 10001",
  O: "01110 10001 10001 10001 10001 10001 01110", P: "11110 10001 10001 11110 10000 10000 10000",
  R: "11110 10001 10001 11110 10100 10010 10001", S: "01111 10000 10000 01110 00001 00001 11110",
  T: "11111 00100 00100 00100 00100 00100 00100", U: "10001 10001 10001 10001 10001 10001 01110",
  Z: "11111 00001 00010 00100 01000 10000 11111", "@": "01110 10001 10111 10101 10111 10000 01111",
};

function text(line, size, color) {
  const rects = [...line].flatMap((char, i) =>
    (GLYPHS[char] ?? "").split(" ").flatMap((row, y) =>
      [...row].map((bit, x) => (bit === "1" ? `<rect x="${i * 6 + x}" y="${y}" width="1" height="1"/>` : "")),
    ),
  );
  const width = line.length * 6 - 1;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * size}" height="${7 * size}" viewBox="0 0 ${width} 7" shape-rendering="crispEdges" fill="${color}">${rects.join("")}</svg>`,
  );
}

async function scaled(path, scale) {
  const { width, height } = await sharp(path).metadata();
  return sharp(path).resize(width * scale, height * scale, { kernel: "nearest" }).png().toBuffer();
}

/** Repeats a strip across the whole width. */
async function strip(path, bottom) {
  const input = await scaled(path, PX);
  const { width, height } = await sharp(input).metadata();
  const top = HEIGHT - bottom * PX - height;
  const wide = await sharp({ create: { width: WIDTH, height, channels: 4, background: "#0000" } })
    .composite(Array.from({ length: Math.floor(WIDTH / width) + 1 }, (_, i) => i * width)
      .filter((left) => left + width <= WIDTH)
      .map((left) => ({ input, left, top: 0 })))
    .png().toBuffer();
  const rest = WIDTH % width;
  if (rest === 0) return { input: wide, left: 0, top };
  const last = await sharp(input).extract({ left: 0, top: 0, width: rest, height }).png().toBuffer();
  return { input: await sharp(wide).composite([{ input: last, left: WIDTH - rest, top: 0 }]).png().toBuffer(), left: 0, top };
}

const sprite = "public/sprites/trainer-pixel.png";
const floor = { create: { width: WIDTH, height: 20 * PX, channels: 4, background: "#f8f8f8" } };

await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: "#78a8f8" } })
  .composite([
    await strip("public/title/sky.png", 40),
    await strip("public/title/clouds-far.png", 34),
    await strip("public/title/clouds-near.png", 20),
    { input: await sharp(floor).png().toBuffer(), left: 0, top: HEIGHT - 20 * PX },
    { input: await scaled("public/title/logo.png", 4), left: 60, top: 60 },
    { input: text("RAUL RODRIGUEZ", 7, "#182878"), left: 92, top: 420 },
    { input: text("COMPUTER SCIENCE @ UCF", 4, "#182878"), left: 92, top: 500 },
    { input: await scaled(sprite, 2), left: 850, top: 110 },
  ])
  .removeAlpha().png({ palette: true }).toFile("app/opengraph-image.png");

// His head, on the gold used for buttons.
const size = 72;
const head = await sharp(sprite).extract({ left: 18, top: 0, width: size, height: size }).png().toBuffer();
const icon = await sharp({ create: { width: size, height: size, channels: 4, background: "#f8b820" } })
  .composite([{ input: head }]).png().toBuffer();
await sharp(icon).resize(size * 3, size * 3, { kernel: "nearest" }).png().toFile("app/icon.png");
