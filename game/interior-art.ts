// Art for the rooms inside each building. Every exhibit is 32x32 so any room can use any of them.
import { ICONS, Painter } from "./painter.ts";

const tiles = (main: string, seam: string, shine: string) =>
  new Painter(16, 16, main)
    .rect(0, 15, 16, 1, seam)
    .rect(15, 0, 1, 16, seam)
    .rect(1, 1, 5, 1, shine)
    .rect(1, 1, 1, 5, shine)
    .grid();

const carpet = () => {
  const art = new Painter(16, 16, "b");
  for (const [x, y] of [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]]) art.rect(x, y, 2, 2, "n");
  return art.grid();
};

const terminal = () =>
  new Painter(32, 32)
    .box(2, 22, 5, 10, "G")
    .box(25, 22, 5, 10, "G")
    .box(0, 14, 32, 10, "g")
    .rect(1, 20, 30, 3, "G")
    .box(5, 0, 22, 15, "u")
    .box(7, 2, 18, 10, "n")
    .rect(9, 4, 7, 1, "t")
    .rect(11, 6, 10, 1, "c")
    .rect(11, 8, 6, 1, "y")
    .rect(9, 10, 4, 1, "t")
    .box(8, 15, 16, 5, "u")
    .rect(10, 17, 12, 1, "g")
    .grid();

const workDesk = () =>
  new Painter(32, 32)
    .box(0, 19, 32, 12, "d")
    .rect(11, 20, 10, 10, "x")
    .box(2, 21, 8, 4, "f")
    .box(2, 25, 8, 4, "f")
    .box(22, 21, 8, 4, "f")
    .box(22, 25, 8, 4, "f")
    .box(0, 11, 32, 9, "l")
    // Laptop
    .box(9, 2, 14, 11, "G")
    .rect(11, 4, 10, 6, "c")
    .box(8, 12, 16, 4, "g")
    // Papers and a mug
    .box(2, 12, 6, 6, "u")
    .rect(4, 14, 2, 1, "g")
    .box(25, 10, 5, 6, "r")
    .grid();

const chalkboard = () =>
  new Painter(32, 32)
    .box(4, 20, 4, 12, "d")
    .box(24, 20, 4, 12, "d")
    .box(0, 1, 32, 22, "f")
    .box(2, 3, 28, 16, "h")
    .rect(5, 6, 12, 1, "u")
    .rect(5, 9, 18, 1, "u")
    .rect(5, 12, 8, 1, "u")
    .rect(21, 12, 5, 1, "y")
    .rect(23, 10, 1, 5, "y")
    .rect(6, 20, 5, 1, "u")
    .grid();

const pedestal = () =>
  new Painter(32, 32)
    .box(7, 20, 18, 11, "g")
    .rect(8, 21, 3, 9, "u")
    .box(4, 16, 24, 5, "u")
    .box(12, 24, 8, 4, "y")
    .stamp(ICONS.trophy, 10, 5)
    .grid();

const counter = () =>
  new Painter(32, 16, "k").rect(0, 1, 32, 5, "u").rect(0, 7, 32, 8, "r").rect(0, 12, 32, 2, "m").grid();

const exitMat = () =>
  new Painter(32, 16)
    .box(1, 2, 30, 13, "m")
    .rect(3, 4, 26, 9, "r")
    .rect(15, 5, 2, 4, "y")
    .rect(13, 8, 6, 1, "y")
    .rect(14, 9, 4, 1, "y")
    .rect(15, 10, 2, 1, "y")
    .grid();

const clerk = [
  "................",
  "....kkkkkkkk....",
  "...kRRRRRRRRk...",
  "..kRRRRRRRRRRk..",
  "..kRRRRRRRRRRk..",
  "..kRRSRRRRSRRk..",
  "..kRSSSSSSSSRk..",
  "..kRSkSSSSkSRk..",
  "..kRSkSSSSkSRk..",
  "..kRSSSSSSSSRk..",
  "..kkRSSmmSSRkk..",
  "....kkSSSSkk....",
  "...kkuTuuTukk...",
  "..kTTTuuuuTTTk..",
  "..kTTTTuuTTTTk..",
  "..kSkTTTTTTkSk..",
  "..kSkTTTTTTkSk..",
  "..kSkTTTTTTkSk..",
  "...kkTTTTTTkk...",
  "....kTTTTTTk....",
  "....knnkknnk....",
  "....knnkknnk....",
  "...kkkkkkkkkk...",
  "................",
];

export const INTERIOR_ART = {
  labFloor: tiles("u", "g", "w"),
  carpet: carpet(),
  hallFloor: tiles("P", "q", "w"),
  centerFloor: tiles("w", "s", "u"),
  terminal: terminal(),
  workDesk: workDesk(),
  chalkboard: chalkboard(),
  pedestal: pedestal(),
  counter: counter(),
  exitMat: exitMat(),
  clerk,
};
