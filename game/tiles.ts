// Every piece of map art is a string grid: one character per pixel, coloured by PALETTE.
// "." is transparent. Art can be larger than one 16x16 tile.

import { INTERIOR_ART } from "./interior-art.ts";
import { TOWN_ART } from "./town-art.ts";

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
  P: "#e8d8a0", // path
  q: "#c8b070", // path dark
  v: "#68a8f8", // water
  G: "#788490", // dark grey
  T: "#48a8a0", // teal
  O: "#f09040", // orange
  o: "#b86020", // dark orange
  z: "#c89020", // dark gold
  S: "#e8b088", // clerk skin
  R: "#8a4a28", // clerk hair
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

export const ART = {
  ...TOWN_ART,
  ...INTERIOR_ART,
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
  stairsDown: [LINE, ...rep("klllkfffkdddkxxk", 14), LINE],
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
