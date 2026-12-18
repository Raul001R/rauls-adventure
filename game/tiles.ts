// Every piece of map art is a string grid: one character per pixel, coloured by PALETTE.
// "." is transparent. Art can be larger than one 16x16 tile.

import { achievements } from "../content/portfolio.ts";
import { Painter } from "./painter.ts";

export const TILE = 16;

export const PALETTE: Record<string, string> = {
  k: "#2b2b2b", // outline
  f: "#c89058", // wood floor
  p: "#b88050", // floor seam
  d: "#a07040", // wood dark
  l: "#e0b078", // wood light
  x: "#5a3c28", // deep shadow
  w: "#f8f0e0", // wall
  s: "#e0d4bc", // wall shade
  u: "#f8f8f8", // white
  g: "#a8b0b8", // grey
  b: "#5880d0", // blue
  n: "#304888", // navy
  c: "#a8d8f8", // sky
  r: "#e05048", // red
  m: "#a83038", // dark red
  y: "#f8d058", // yellow
  t: "#78c850", // green
  e: "#58a838", // green dark
  h: "#387028", // green shadow
  z: "#c89020", // dark gold
};

type Grid = string[];
const rep = (row: string, count: number): Grid => Array<string>(count).fill(row);
const flip = (row: string) => [...row].reverse().join("");
export const flipGrid = (grid: Grid): Grid => grid.map(flip);
/** Adds a mirrored right half. */
const mirror = (grid: Grid): Grid => grid.map((row) => row + flip(row));
const LINE = "k".repeat(16);

const plank = (joint: number) => [...rep("f".repeat(joint) + "p" + "f".repeat(15 - joint), 3), "p".repeat(16)];
const shelf = (books: string) => ["kxxxxxxxxxxxxxxk", ...rep(books, 5), "kllllllllllllllk", "kddddddddddddddk"];

const rugCorner = [
  "m".repeat(24),
  "m" + "r".repeat(23),
  "mr" + "y".repeat(22),
  ...rep("mry" + "r".repeat(21), 2),
  "mryrr" + "m".repeat(19),
  ...rep("mryrrm" + "r".repeat(18), 10),
];

/** A standing mirror in a gold frame. */
const mirrorArt = () =>
  new Painter(16, 32)
    .box(1, 27, 4, 5, "d")
    .box(11, 27, 4, 5, "d")
    .box(1, 1, 14, 28, "y")
    .rect(2, 26, 12, 2, "z")
    .rect(13, 3, 1, 24, "z")
    .box(3, 3, 10, 23, "c")
    // Diagonal glints
    .stamp(["....u", "...uu", "..uu.", ".uu..", "uu...", "u...."], 5, 6)
    .stamp(["...u", "..u.", ".u..", "u..."], 7, 15)
    .grid();

const TROPHY = ["yyyyyyyy", "y.yuyy.y", "yyyuyyyy", "..yyyy..", "...yy...", "...yy...", "..zzzz.."];
export const CASE_SLOTS = 6;

/** A glass cabinet with one trophy per achievement, filled from the top shelf. */
export const trophyCase = (count: number) => {
  const art = new Painter(32, 32)
    .box(0, 0, 32, 31, "d")
    .rect(1, 1, 30, 1, "l")
    .box(1, 3, 30, 11, "n")
    .box(1, 14, 30, 11, "n")
    .box(2, 26, 13, 4, "f")
    .box(17, 26, 13, 4, "f")
    .rect(1, 31, 3, 1, "k")
    .rect(28, 31, 3, 1, "k");
  for (let i = 0; i < Math.min(count, CASE_SLOTS); i++) {
    art.stamp(TROPHY, 3 + (i % 3) * 9, i < 3 ? 6 : 17);
  }
  return art.grid();
};

export const ART = {
  floor: [...plank(7), ...plank(3), ...plank(11), ...plank(1)],
  wallTop: [LINE, "s".repeat(16), ...rep("w".repeat(16), 14)],
  wallBase: [...rep("w".repeat(16), 11), "s".repeat(16), "l".repeat(16), ...rep("d".repeat(16), 2), LINE],
  window: [
    "................",
    ".kkkkkkkkkkkkkk.",
    ".kuuuuuuuuuuuuk.",
    ...rep(".kuccccuuccccuk.", 2),
    ".kucuccuucuccuk.",
    ".kuccucuuccucuk.",
    ".kuuuuuuuuuuuuk.",
    ...rep(".kuccccuuccccuk.", 4),
    ".kuuuuuuuuuuuuk.",
    LINE,
    "ssssssssssssssss",
    "................",
  ],
  bookshelf: [
    LINE,
    "kllllllllllllllk",
    "kddddddddddddddk",
    ...shelf("kxrrbbxyyeebbrxk"),
    ...shelf("kxbbyyrrxeebbyxk"),
    ...shelf("kxeerrbbyyxrrbxk"),
    ...rep("kffffffffffffffk", 3),
    LINE,
    "kk............kk",
  ],
  desk: mirror([
    LINE,
    "klllllllllllllll",
    ...rep("kfffffffffffffff", 2),
    "kddddddddddddddd",
    LINE,
    ...rep("kddddddddkxxxxxx", 3),
    "kdddkkdddkxxxxxx",
    "kkkkkkkkkkxxxxxx",
    "kddddddddkxxxxxx",
    "kdddkkdddkxxxxxx",
    "kddddddddkxxxxxx",
    "kkkkkkkkkkxxxxxx",
    ".kk....kk.......",
  ]),
  pc: [
    ".kkkkkkkkkkkkkk.",
    ".kuuuuuuuuuuuuk.",
    ".kukkkkkkkkkkuk.",
    ".kuknnnnnnnnkuk.",
    ".kukntttnnnnkuk.",
    ".kuknnnnnnnnkuk.",
    ".kukntttttnnkuk.",
    ".kuknnnnnnnnkuk.",
    ".kukkkkkkkkkkuk.",
    ".kuuuuuuuuuutuk.",
    ".kkkkkkkkkkkkkk.",
    ".....kggggk.....",
    "..kkkkkkkkkkkk..",
    "..kguguguguguk..",
    "..kkkkkkkkkkkk..",
    "................",
  ],
  tv: [
    "....k......k....",
    ".....k....k.....",
    "......k..k......",
    ".kkkkkkkkkkkkkk.",
    ".krrrrrrrrrrrrk.",
    ".krkkkkkkkkkkrk.",
    ".krkunnnnnnnkrk.",
    ".krknunnnnnnkrk.",
    ...rep(".krknnnnnnnnkrk.", 3),
    ".krkkkkkkkkkkrk.",
    ".krrrrrrrryryrk.",
    ".kkkkkkkkkkkkkk.",
    "kllllllllllllllk",
    LINE,
    ...rep("kffffffffffffffk", 2),
    "kfffffkkkkfffffk",
    ...rep("kffffffffffffffk", 2),
    "kddddddddddddddk",
    LINE,
    "kk............kk",
  ],
  plant: [
    "......kkkk......",
    "....kkttttkk....",
    "..kkttettettkk..",
    ".kttettttttettk.",
    "kteetttettteettk",
    "kttteettteettttk",
    "keetttteetttteek",
    ".kehetteettehek.",
    ".kheeteeeeteehk.",
    "..khheeeeeehhk..",
    "...kkhheehhkk...",
    ".....kkddkk.....",
    ...rep("......kddk......", 2),
    "..kkkkkkkkkkkk..",
    "..krrrrrrrrrrk..",
    "..kmmmmmmmmmmk..",
    ...rep("...krrrrrrmmk...", 4),
    ...rep("....krrrrmmk....", 2),
    ".....kkkkkk.....",
  ],
  bed: [
    LINE,
    "kllllllllllllllk",
    "kffffffffffffffk",
    "kddddddddddddddk",
    LINE,
    "kssssssssssssssk",
    "kskkkkkkkkkkkksk",
    ...rep("kskuuuuuuuuuuksk", 3),
    "kskggggggggggksk",
    "kskkkkkkkkkkkksk",
    "kssssssssssssssk",
    LINE,
    ...rep("kcccccccccccccck", 2),
    ...rep("kbbbbbbbbbbbbbbk", 5),
    "knnnnnnnnnnnnnnk",
    ...rep("kbbbbbbbbbbbbbbk", 5),
    "knnnnnnnnnnnnnnk",
    LINE,
    "kffffffffffffffk",
    "kddddddddddddddk",
    LINE,
  ],
  phone: [
    ...rep("................", 7),
    "..kkkkkkkkkkkk..",
    ".krrrrrrrrrrrrk.",
    ".krrkkkkkkkkrrk.",
    ".kkkkrrrrrrkkkk.",
    "...krruuuurrk...",
    "..krrruuuurrrk..",
    "..krrrrrrrrrrk..",
    "..kkkkkkkkkkkk..",
    "................",
  ],
  mirror: mirrorArt(),
  trophyCase: trophyCase(achievements.length),
  rug: mirror([...rugCorner, ...[...rugCorner].reverse()]),
} satisfies Record<string, Grid>;

export type ArtName = keyof typeof ART;

/** Draws a grid once to an offscreen canvas so each frame only copies it. */
export function renderGrid(grid: Grid, palette: Record<string, string> = PALETTE): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = grid[0].length;
  canvas.height = grid.length;
  const ctx = canvas.getContext("2d")!;
  grid.forEach((row, y) =>
    [...row].forEach((char, x) => {
      if (char === ".") return;
      ctx.fillStyle = palette[char];
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}

export function renderAllArt(): Record<ArtName, HTMLCanvasElement> {
  return Object.fromEntries(Object.entries(ART).map(([name, grid]) => [name, renderGrid(grid)])) as Record<
    ArtName,
    HTMLCanvasElement
  >;
}
