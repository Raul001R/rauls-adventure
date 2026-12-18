import type { Direction } from "../player.ts";
import { ART, TILE, type ArtName } from "../tiles.ts";
import type { Interaction } from "../triggers.ts";

export type MapObject = {
  art: ArtName;
  /** Leftmost tile. */
  x: number;
  /** Tile row the bottom edge rests on. */
  y: number;
  /** Pixels to raise the art, e.g. a PC sitting on a desk. */
  lift?: number;
  /** How many tile rows block walking, counted up from y. 0 means it never blocks. */
  solidRows: number;
  /** An open doorway: this tile column of the bottom row can be walked into. */
  doorway?: number;
  /** What happens when the player faces it and presses A. */
  interaction?: Interaction;
};

export type MapId = "bedroom" | "town" | "lab" | "office" | "academy" | "hall" | "center";

export type Spot = { x: number; y: number; facing: Direction };

/** Where a warp leads: the map's spawn, unless `at` says otherwise. */
export type Destination = { map: MapId; at?: Spot };

export type GameMap = {
  id: MapId;
  /** Describes the scene to screen readers. */
  label: string;
  /** One character per tile, looked up in `legend`. */
  ground: string[];
  /** `edge` is a palette colour drawn where this ground meets a different one. */
  legend: Record<string, { art: ArtName; solid: boolean; edge?: string }>;
  /** Drawn in this order. */
  objects: MapObject[];
  /** Stepping on one of these tiles moves the player to another map. */
  warps: { x: number; y: number; to: Destination }[];
  spawn: Spot;
};

export const mapSize = (map: GameMap) => ({ width: map.ground[0].length, height: map.ground.length });

const covers = (object: MapObject, x: number, y: number) =>
  x >= object.x &&
  x < object.x + ART[object.art][0].length / TILE &&
  y <= object.y &&
  y > object.y - object.solidRows &&
  !(y === object.y && x === object.doorway);

export function isSolid(map: GameMap, x: number, y: number): boolean {
  const ground = map.ground[y]?.[x];
  if (ground === undefined || map.legend[ground].solid) return true;
  return map.objects.some((object) => covers(object, x, y));
}

/** The object on this tile that does something when the player presses A. */
export const interactiveAt = (map: GameMap, x: number, y: number): MapObject | undefined =>
  map.objects.find((object) => object.interaction && covers(object, x, y));

export const warpAt = (map: GameMap, x: number, y: number): Destination | undefined =>
  map.warps.find((warp) => warp.x === x && warp.y === y)?.to;
