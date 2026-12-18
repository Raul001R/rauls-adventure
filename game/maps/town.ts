import type { ArtName } from "../tiles.ts";
import type { TriggerId } from "../triggers.ts";
import type { GameMap, MapObject } from "./types.ts";

const tree = (x: number, y: number): MapObject => ({ art: "tree", x, y, solidRows: 2 });
const fence = (x: number, y: number): MapObject => ({ art: "fence", x, y, solidRows: 1 });

const ground = [
  "..............................",
  "..............................",
  "..............................",
  "..........ff.....ff........f..",
  "..........ff.....ff.......ff..",
  "..........................ff..",
  "..f........f.....f........f...",
  "..f.......ff.....ff.......ff..",
  "..ff..P.......P.......P...ff..",
  "..PPPPPPPPPPPPPPPPPPPPPPPPPP..",
  "..PPPPPPPPPPPPPPPPPPPPPPPPPP..",
  "..,,,....PP......PP..WWWWWW...",
  "..,,,,...PP.,,,,.PP..WWWWWW...",
  "..,,.....PP.,,,,.PP...........",
  "........fPP......PP........,..",
  "........fPP......PP.......,,..",
  "........fPP......PP.......,,..",
  "..f......PP......PPf......ff..",
  "..ff.P...PP...P..PPf..P...ff..",
  "..PPPPPPPPPPPPPPPPPPPPPPPPPP..",
  "..PPPPPPPPPPPPPPPPPPPPPPPPPP..",
  "...........ffffff.............",
  "..............................",
  "..............................",
];

const border = [
  ...Array.from({ length: 15 }, (_, i) => tree(i * 2, 1)),
  ...Array.from({ length: 10 }, (_, i) => [tree(0, i * 2 + 3), tree(28, i * 2 + 3)]).flat(),
  ...Array.from({ length: 15 }, (_, i) => tree(i * 2, 23)),
];

/** A building whose door is in the middle of its bottom row, with a sign two tiles to the right. */
function place(art: ArtName, left: number, bottom: number, cols: number, rows: number, sign: TriggerId): MapObject[] {
  const door = left + (cols - 1) / 2;
  return [
    { art, x: left, y: bottom, solidRows: rows, doorway: door },
    { art: "sign", x: door + 2, y: bottom + 1, solidRows: 1, trigger: sign },
  ];
}

// Phase 4 opens these doors by replacing them with warps.
const locked = (x: number, y: number): MapObject => ({ art: "doorStep", x, y, solidRows: 1, trigger: "lockedDoor" });

export const town: GameMap = {
  id: "town",
  label: "A small town with six buildings, seen from above",
  ground,
  legend: {
    ".": { art: "grass", solid: false },
    f: { art: "flowers", solid: false },
    ",": { art: "tallGrass", solid: false },
    P: { art: "path", solid: false, edge: "q" },
    W: { art: "water", solid: true, edge: "n" },
  },
  objects: [
    ...border,
    tree(10, 5),
    tree(17, 5),
    ...place("lab", 3, 7, 7, 5, "signLab"),
    ...place("office", 12, 7, 5, 6, "signOffice"),
    ...place("academy", 19, 7, 7, 4, "signAcademy"),
    tree(25, 14),
    ...place("hall", 3, 17, 5, 5, "signHall"),
    ...place("home", 12, 17, 5, 4, "signHome"),
    ...place("center", 20, 17, 5, 4, "signCenter"),
    locked(6, 7),
    locked(14, 7),
    locked(22, 7),
    locked(5, 17),
    locked(22, 17),
    ...[3, 4, 5, 6, 7, 8, 19, 20, 21, 22, 23, 24, 25, 26].map((x) => fence(x, 21)),
  ],
  spawn: { x: 14, y: 18, facing: "down" },
};
