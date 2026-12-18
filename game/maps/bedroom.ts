import { bedroomPc, bookshelf } from "../triggers.ts";
import type { GameMap } from "./types.ts";

export const bedroom: GameMap = {
  id: "bedroom",
  label: "Raul's bedroom, seen from above",
  ground: [
    "TTTTTTTTTT",
    "BBBBBBBBBB",
    "..........",
    "..........",
    "..........",
    "..........",
    "..........",
    "..........",
  ],
  legend: {
    T: { art: "wallTop", solid: true },
    B: { art: "wallBase", solid: true },
    ".": { art: "floor", solid: false },
  },
  objects: [
    { art: "window", x: 2, y: 0, lift: -5, solidRows: 0 },
    { art: "window", x: 7, y: 0, lift: -5, solidRows: 0 },
    { art: "rug", x: 4, y: 5, solidRows: 0 },
    { art: "bookshelf", x: 0, y: 2, solidRows: 1, interaction: bookshelf },
    { art: "bookshelf", x: 1, y: 2, solidRows: 1, interaction: bookshelf },
    { art: "desk", x: 3, y: 2, solidRows: 1, interaction: bedroomPc },
    { art: "pc", x: 3, y: 2, lift: 11, solidRows: 0 },
    { art: "tv", x: 6, y: 2, solidRows: 1 },
    { art: "stairsDown", x: 9, y: 2, solidRows: 0 },
    { art: "bed", x: 0, y: 6, solidRows: 2 },
    { art: "plant", x: 9, y: 7, solidRows: 1 },
  ],
  warps: [{ x: 9, y: 2, to: { map: "town" } }],
  spawn: { x: 1, y: 6, facing: "down" },
};
