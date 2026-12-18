import { bedroom } from "./maps/bedroom.ts";
import { town } from "./maps/town.ts";
import type { GameMap, MapId } from "./maps/types.ts";
import type { Direction } from "./player.ts";

export const MAPS: Record<MapId, GameMap> = { bedroom, town };

export type Destination = { map: MapId; x: number; y: number; facing: Direction };
type Warp = { x: number; y: number; to: Destination };

/** Stepping on one of these tiles moves the player to another map. */
export const WARPS: Record<MapId, Warp[]> = {
  bedroom: [{ x: 9, y: 2, to: { map: "town", x: 14, y: 18, facing: "down" } }],
  town: [{ x: 14, y: 17, to: { map: "bedroom", x: 9, y: 3, facing: "down" } }],
};

export const warpAt = (map: MapId, x: number, y: number) =>
  WARPS[map].find((warp) => warp.x === x && warp.y === y)?.to;
