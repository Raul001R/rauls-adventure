import type { Direction } from "../player.ts";
import { ART, TILE, type ArtName } from "../tiles.ts";
import type { TriggerId } from "../triggers.ts";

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
  trigger?: TriggerId;
};

export type MapId = "bedroom" | "town";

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
  spawn: { x: number; y: number; facing: Direction };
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

export function triggerAt(map: GameMap, x: number, y: number): TriggerId | undefined {
  return map.objects.find((object) => object.trigger && covers(object, x, y))?.trigger;
}
