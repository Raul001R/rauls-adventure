import type { Direction } from "./player.ts";
import type { SectionId } from "./sections.ts";
import { ART, TILE, type ArtName } from "./tiles.ts";

export type RoomObject = {
  art: ArtName;
  /** Leftmost tile. */
  x: number;
  /** Tile row the bottom edge rests on. */
  y: number;
  /** Pixels to raise the art, e.g. a PC sitting on a desk. */
  lift?: number;
  /** How many tile rows block walking, counted up from y. 0 means it never blocks. */
  solidRows: number;
  /** The part of the portfolio it opens when the player faces it and presses A. */
  section?: SectionId;
};

export type Room = {
  /** Describes the scene to screen readers. */
  label: string;
  /** One character per tile, looked up in `legend`. */
  ground: string[];
  legend: Record<string, { art: ArtName; solid: boolean }>;
  /** Drawn in this order. */
  objects: RoomObject[];
  spawn: { x: number; y: number; facing: Direction };
};

export const bedroom: Room = {
  label: "Raul's bedroom, seen from above",
  ground: [
    "TTTTTTTTTTTT",
    "BBBBBBBBBBBB",
    "............",
    "............",
    "............",
    "............",
    "............",
    "............",
  ],
  legend: {
    T: { art: "wallTop", solid: true },
    B: { art: "wallBase", solid: true },
    ".": { art: "floor", solid: false },
  },
  objects: [
    { art: "window", x: 4, y: 0, lift: -3, solidRows: 0 },
    { art: "window", x: 6, y: 0, lift: -3, solidRows: 0 },
    { art: "rug", x: 5, y: 5, solidRows: 0 },
    { art: "bookshelf", x: 0, y: 2, solidRows: 1, section: "education" },
    { art: "bookshelf", x: 1, y: 2, solidRows: 1, section: "education" },
    { art: "desk", x: 3, y: 2, solidRows: 1 },
    { art: "pc", x: 3, y: 2, lift: 11, solidRows: 1, section: "projects" },
    { art: "phone", x: 4, y: 2, lift: 11, solidRows: 1, section: "contact" },
    { art: "tv", x: 6, y: 2, solidRows: 1, section: "about" },
    { art: "mirror", x: 8, y: 2, solidRows: 1, section: "experience" },
    { art: "trophyCase", x: 10, y: 2, solidRows: 1, section: "achievements" },
    { art: "bed", x: 0, y: 6, solidRows: 2 },
    { art: "plant", x: 11, y: 7, solidRows: 1 },
  ],
  spawn: { x: 1, y: 6, facing: "down" },
};

export const roomSize = (room: Room) => ({ width: room.ground[0].length, height: room.ground.length });

const covers = (object: RoomObject, x: number, y: number) =>
  x >= object.x &&
  x < object.x + ART[object.art][0].length / TILE &&
  y <= object.y &&
  y > object.y - object.solidRows;

export function isSolid(room: Room, x: number, y: number): boolean {
  const ground = room.ground[y]?.[x];
  if (ground === undefined || room.legend[ground].solid) return true;
  return room.objects.some((object) => covers(object, x, y));
}

/** The part of the portfolio this tile opens, if any. */
export const sectionAt = (room: Room, x: number, y: number): SectionId | undefined =>
  room.objects.find((object) => object.section && covers(object, x, y))?.section;
