import type { Achievement, Education, Experience, Project } from "../../content/portfolio.ts";
import type { ArtName } from "../tiles.ts";
import {
  aboutAchievement,
  aboutJob,
  aboutProject,
  aboutSchool,
  contact,
  type Interaction,
} from "../triggers.ts";
import { DOORS, type Building } from "./town.ts";
import type { GameMap, MapObject } from "./types.ts";

const WIDTH = 10;
const MIN_HEIGHT = 8;
const EXIT_X = 4; // the mat covers this tile and the next

/** Left tiles of 1, 2 or 3 exhibits, each two tiles wide, spaced evenly across the room. */
const COLUMNS = [[], [4], [2, 6], [1, 4, 7]];

/** A walled room with an exit mat at the bottom that leads back to the building's front door. */
function room(id: Building, label: string, floor: ArtName, height: number, objects: MapObject[]): GameMap {
  const door = DOORS[id];
  const back = { map: "town", at: { x: door.x, y: door.y + 1, facing: "down" } } as const;
  return {
    id,
    label,
    ground: ["T".repeat(WIDTH), "B".repeat(WIDTH), ...Array<string>(height - 2).fill(".".repeat(WIDTH))],
    legend: {
      T: { art: "wallTop", solid: true },
      B: { art: "wallBase", solid: true },
      ".": { art: floor, solid: false },
    },
    objects: [
      { art: "exitMat", x: EXIT_X, y: height - 1, solidRows: 0 },
      { art: "plant", x: 0, y: 2, solidRows: 1 },
      { art: "plant", x: WIDTH - 1, y: 2, solidRows: 1 },
      ...objects,
    ],
    warps: [EXIT_X, EXIT_X + 1].map((x) => ({ x, y: height - 1, to: back })),
    spawn: { x: EXIT_X, y: height - 2, facing: "up" },
  };
}

/** A room with one exhibit per item. It gets longer as items are added. */
function gallery(id: Building, label: string, floor: ArtName, art: ArtName, items: Interaction[]): GameMap {
  const perRow = items.length === 4 ? 2 : 3; // four look better as 2 + 2 than 3 + 1
  const objects = items.map((interaction, index): MapObject => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, items.length - row * perRow);
    return { art, x: COLUMNS[inRow][index % perRow], y: 3 + row * 3, solidRows: 2, interaction };
  });
  const lastRow = Math.max(3, ...objects.map((object) => object.y));
  return room(id, label, floor, Math.max(MIN_HEIGHT, lastRow + 4), objects);
}

export const lab = (projects: Project[]) =>
  gallery("lab", "Research Lab, with one terminal per project", "labFloor", "terminal", projects.map(aboutProject));

export const office = (jobs: Experience[]) =>
  gallery("office", "Work HQ, with one desk per job", "carpet", "workDesk", jobs.map(aboutJob));

export const academy = (schools: Education[]) =>
  gallery("academy", "Academy, with one chalkboard per school", "floor", "chalkboard", schools.map(aboutSchool));

export const hall = (achievements: Achievement[]) =>
  gallery(
    "hall",
    "Hall of Badges, with one pedestal per achievement",
    "hallFloor",
    "pedestal",
    achievements.map(aboutAchievement),
  );

export const center = () =>
  room("center", "Trainer Center, with a clerk behind the front desk", "centerFloor", MIN_HEIGHT, [
    { art: "clerk", x: 4, y: 3, solidRows: 1 },
    ...[0, 2, 4, 6, 8].map((x): MapObject => ({ art: "counter", x, y: 4, solidRows: 1, interaction: contact })),
  ]);
