import type { ArtName } from "../tiles.ts";
import { say } from "../triggers.ts";
import type { GameMap, MapId, MapObject } from "./types.ts";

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

export type Building = Exclude<MapId, "bedroom" | "town">;

/** The tile each front door is on. */
export const DOORS = {
  lab: { x: 6, y: 7 },
  office: { x: 14, y: 7 },
  academy: { x: 22, y: 7 },
  hall: { x: 5, y: 17 },
  home: { x: 14, y: 17 },
  center: { x: 22, y: 17 },
} satisfies Record<Building | "home", { x: number; y: number }>;

/** A building centred on its front door, with a sign two tiles to the right. */
function place(id: keyof typeof DOORS, cols: number, rows: number, sign: string): MapObject[] {
  const { x, y } = DOORS[id];
  const art: ArtName = id;
  return [
    { art, x: x - (cols - 1) / 2, y, solidRows: rows, doorway: x },
    { art: "sign", x: x + 2, y: y + 1, solidRows: 1, interaction: say(sign) },
  ];
}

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
    ...place("lab", 7, 5, "RESEARCH LAB — Projects inside"),
    ...place("office", 5, 6, "WORK HQ — Experience"),
    ...place("academy", 7, 4, "ACADEMY — Education"),
    tree(25, 14),
    ...place("hall", 5, 5, "HALL OF BADGES — Achievements"),
    ...place("home", 5, 4, "RAUL'S HOUSE"),
    ...place("center", 5, 4, "TRAINER CENTER — Contact Raul"),
    ...[3, 4, 5, 6, 7, 8, 19, 20, 21, 22, 23, 24, 25, 26].map((x) => fence(x, 21)),
  ],
  warps: [
    { ...DOORS.lab, to: { map: "lab" } },
    { ...DOORS.office, to: { map: "office" } },
    { ...DOORS.academy, to: { map: "academy" } },
    { ...DOORS.hall, to: { map: "hall" } },
    { ...DOORS.center, to: { map: "center" } },
    { ...DOORS.home, to: { map: "bedroom", at: { x: 9, y: 3, facing: "down" } } },
  ],
  spawn: { x: 14, y: 18, facing: "down" },
};
