// Outdoor art. Big pieces are painted with code, but the result is the same kind of
// string grid as the art in tiles.ts.

import { ICONS, Painter } from "./painter.ts";

type Grid = string[];

type BuildingStyle = {
  /** Size in tiles. Odd widths keep the door in the middle column. */
  cols: number;
  rows: number;
  /** Roof height in pixels. */
  roofHeight: number;
  /** Main, shadow and highlight colours. */
  roof: [string, string, string];
  wall: string;
  wallShade: string;
  door: string;
  windowRows?: number;
  icon?: keyof typeof ICONS;
};

function building(style: BuildingStyle): Grid {
  const { cols, rows, roofHeight, wall, wallShade, door, windowRows = 1, icon } = style;
  const [main, shadow, highlight] = style.roof;
  const width = cols * 16;
  const height = rows * 16;
  const art = new Painter(width, height);

  // Walls, with a shaded strip under the roof and a stone base.
  art.box(3, roofHeight - 4, width - 6, height - roofHeight + 4, wall);
  art.rect(4, roofHeight, width - 8, 3, wallShade);
  art.rect(4, height - 4, width - 8, 3, "g");

  // Windows in every column except the door's.
  const middle = (cols - 1) / 2;
  for (let row = 0; row < windowRows; row++)
    for (let col = 0; col < cols; col++) {
      if (col === middle && row === windowRows - 1) continue;
      const x = col * 16 + (col < middle ? 5 : col > middle ? 1 : 3);
      const y = height - 21 - (windowRows - 1 - row) * 16;
      art.box(x, y, 10, 11, "c").rect(x + 1, y + 1, 8, 2, "v").rect(x + 4, y + 1, 2, 9, "u");
    }

  // Door.
  const doorX = middle * 16;
  art.box(doorX, height - 22, 16, 22, door);
  art.box(doorX + 3, height - 19, 10, 8, "c").rect(doorX + 11, height - 8, 2, 2, "y");

  // Shingled roof with cut corners and a dark eave.
  const inRoof = (x: number, y: number) => {
    const inset = Math.max(0, 7 - y);
    return y >= 0 && y < roofHeight && x >= inset && x < width - inset;
  };
  art.shape((x, y) => {
    if (!inRoof(x, y)) return null;
    if (y >= roofHeight - 4) return shadow;
    if (y < 4) return highlight;
    const course = Math.floor(y / 6);
    if (y % 6 === 5 || (x + (course % 2) * 5) % 10 === 0) return shadow;
    return main;
  });

  if (icon) {
    const x = width / 2 - 9;
    const y = Math.round((roofHeight - 4) / 2) - 8;
    art.box(x, y, 18, 18, "u").stamp(ICONS[icon], x + 3, y + 3);
  }
  return art.grid();
}

const grass = () => {
  const art = new Painter(16, 16, "t");
  for (const [x, y] of [[2, 3], [10, 1], [6, 8], [13, 10], [1, 13], [9, 14]]) {
    art.rect(x, y, 1, 2, "e").rect(x + 2, y, 1, 2, "e").rect(x + 1, y + 1, 1, 1, "e");
  }
  return art;
};

const flower = (art: Painter, x: number, y: number, petal: string) =>
  art.rect(x + 1, y, 2, 4, petal).rect(x, y + 1, 4, 2, petal).rect(x + 1, y + 1, 2, 2, "y").rect(x + 1, y + 4, 1, 2, "h");

const flowers = () => {
  const art = grass();
  flower(art, 2, 1, "r");
  flower(art, 10, 4, "u");
  flower(art, 4, 9, "u");
  flower(art, 11, 10, "r");
  return art.grid();
};

const tallGrass = () => {
  const art = grass();
  for (const y of [1, 9])
    for (const x of [0, 5, 10]) {
      art.rect(x + 2, y, 1, 6, "h").rect(x, y + 2, 1, 4, "h").rect(x + 4, y + 2, 1, 4, "h");
      art.rect(x + 1, y + 3, 1, 3, "e").rect(x + 3, y + 3, 1, 3, "e");
    }
  return art.grid();
};

const path = () => {
  const art = new Painter(16, 16, "P");
  for (const [x, y] of [[3, 2], [11, 4], [6, 9], [13, 12], [2, 14]]) art.rect(x, y, 2, 1, "q");
  return art.grid();
};

const water = () => {
  const art = new Painter(16, 16, "v");
  for (const [x, y] of [[2, 3], [9, 7], [4, 12]]) art.rect(x, y, 5, 1, "c").rect(x + 1, y + 1, 3, 1, "b");
  return art.grid();
};

const tree = () => {
  const crown = [[16, 11, 10], [9, 16, 8], [23, 16, 8], [16, 18, 9]];
  return new Painter(32, 32)
    .box(12, 23, 8, 9, "d")
    .rect(17, 24, 2, 7, "x")
    .shape((x, y) => {
      if (!crown.some(([cx, cy, r]) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r)) return null;
      const light = Math.hypot(x - 11, y - 7) + ((x + y) % 2) * 1.5;
      return light < 6 ? "t" : light < 15 ? "e" : "h";
    })
    .grid();
};

const sign = [
  "................",
  "................",
  ".kkkkkkkkkkkkkk.",
  ".kllllllllllllk.",
  ".klddddldddldlk.",
  ".kllllllllllllk.",
  ".kldddldddddllk.",
  ".kllllllllllllk.",
  ".kddddddddddddk.",
  ".kkkkkkkkkkkkkk.",
  "......kddk......",
  "......kddk......",
  "......kddk......",
  "......kddk......",
  "......kkkk......",
  "................",
];

const fence = [
  "................",
  "................",
  "................",
  "..kkkk....kkkk..",
  "..kllk....kllk..",
  "kkkllkkkkkkllkkk",
  "llllllllllllllll",
  "dddddddddddddddd",
  "kkkffkkkkkkffkkk",
  "..kffk....kffk..",
  "kkkffkkkkkkffkkk",
  "llllllllllllllll",
  "dddddddddddddddd",
  "kkkffkkkkkkffkkk",
  "..kffk....kffk..",
  "..kkkk....kkkk..",
];

export const TOWN_ART = {
  grass: grass().grid(),
  flowers: flowers(),
  tallGrass: tallGrass(),
  path: path(),
  water: water(),
  tree: tree(),
  sign,
  fence,
  lab: building({ cols: 7, rows: 5, roofHeight: 38, roof: ["u", "g", "u"], wall: "u", wallShade: "g", door: "T", windowRows: 2, icon: "flask" }),
  office: building({ cols: 5, rows: 6, roofHeight: 30, roof: ["b", "n", "v"], wall: "g", wallShade: "G", door: "n", windowRows: 3, icon: "briefcase" }),
  academy: building({ cols: 7, rows: 4, roofHeight: 36, roof: ["O", "o", "y"], wall: "w", wallShade: "s", door: "d", icon: "book" }),
  hall: building({ cols: 5, rows: 5, roofHeight: 46, roof: ["y", "z", "w"], wall: "w", wallShade: "s", door: "z", icon: "trophy" }),
  center: building({ cols: 5, rows: 4, roofHeight: 36, roof: ["r", "m", "O"], wall: "u", wallShade: "g", door: "r", icon: "plus" }),
  home: building({ cols: 5, rows: 4, roofHeight: 34, roof: ["d", "x", "l"], wall: "w", wallShade: "s", door: "e" }),
} satisfies Record<string, Grid>;
