import type { Direction } from "./player.ts";
import { flipGrid, renderGrid } from "./tiles.ts";

/** 0 is standing; 1 and 2 are alternate feet forward. */
export type Stride = 0 | 1 | 2;

export interface PlayerSprite {
  /** Draws the player standing on the tile whose top-left pixel is (x, y). */
  draw(ctx: CanvasRenderingContext2D, x: number, y: number, facing: Direction, stride: Stride): void;
}

export const PLAYER_COLORS: Record<string, string> = {
  k: "#2b2b2b", // outline and glasses
  h: "#3a3036", // hair
  H: "#5c5058", // hair highlight
  s: "#c87848", // skin
  S: "#a05a34", // skin shade
  w: "#f8f8f8", // tee and lenses
  W: "#ccc8d8", // tee shade
  j: "#6890b8", // jeans
  J: "#4a6890", // jeans shade
};

const AFRO = [
  "....kkkkkkkk....",
  "...khhHHhhhhk...",
  "..khHHhhhhhhhk..",
  ".khhHhhhhhHhhhk.",
  ".khhhhhhhhHHhhk.",
  ".khhhhhhhhhhhhk.",
];
const TORSO = [
  "..kwwwwwwwwwwk..",
  "..kwwwwwwwwwwk..",
  "..kskwwwwwwksk..",
  "..kskwwwwwwksk..",
  "..kskWWWWWWksk..",
  "...kkjjjjjjkk...",
];
const FRONT = [
  ...AFRO,
  ".khhsshsshsshhk.",
  ".khkkkksskkkkhk.",
  ".khkwwkkkkwwkhk.",
  ".khkwkksskkwkhk.",
  ".khkkkksskkkkhk.",
  "..kksssSSssskk..",
  "....kSskksSk....",
  "...kkwwsswwkk...",
  ...TORSO,
];
const BACK = [
  ...AFRO,
  ".khhhhhhhhhhhhk.",
  ".khhhhhhhhhhhhk.",
  ".khhhHHhhhhhhhk.",
  ".khhhhhhhhhhhhk.",
  "..khhhhhhhhhhk..",
  "...kkhhhhhhkk...",
  "....kksssskk....",
  "...kkwwwwwwkk...",
  ...TORSO,
];
const SIDE = [
  ...AFRO,
  ".ksshhhhhhhhhhk.",
  ".kkkkkkkkhhhhhk.",
  ".kwwkssSshhhhhk.",
  ".kwkksssshhhhhk.",
  ".kkkkssssshhhk..",
  "..kSssssskhhk...",
  "...kkssSkkkk....",
  "....kkwwwkk.....",
  "....kwwwwwwk....",
  "....kwwwwwwk....",
  "....kwksskwk....",
  "....kwksskwk....",
  "....kWksskWk....",
  "....kjjkkjjk....",
];

const LEGS_STAND = ["....kjjkkjjk....", "....kjJkkJjk....", "...kwwwkkwwwk...", "...kkkk..kkkk..."];
const LEGS_STEP = ["....kjjkkjjk....", "...kwwwkkJjk....", "...kkkk.kwwwk...", "........kkkkk..."];
const SIDE_STAND = ["....kjjjjjjk....", "....kkjjJJkk....", "...kwwwwwwk.....", "...kkkkkkkk....."];
const SIDE_STEP = ["....kjjjjjjk....", "...kjjjkkJJJk...", "..kwwwk..kwwwk..", "..kkkkk..kkkkk.."];

const left = [[...SIDE, ...SIDE_STAND], [...SIDE, ...SIDE_STEP], [...SIDE, ...SIDE_STEP]];

/** One 16x24 frame per stride, for each direction. */
export const FRAMES: Record<Direction, string[][]> = {
  down: [[...FRONT, ...LEGS_STAND], [...FRONT, ...LEGS_STEP], [...FRONT, ...flipGrid(LEGS_STEP)]],
  up: [[...BACK, ...LEGS_STAND], [...BACK, ...LEGS_STEP], [...BACK, ...flipGrid(LEGS_STEP)]],
  left,
  right: left.map(flipGrid),
};

const FEET_OFFSET = 14;

export function createPlayerSprite(): PlayerSprite {
  const images = Object.fromEntries(
    Object.entries(FRAMES).map(([facing, grids]) => [facing, grids.map((grid) => renderGrid(grid, PLAYER_COLORS))]),
  ) as Record<Direction, HTMLCanvasElement[]>;
  return {
    draw(ctx, x, y, facing, stride) {
      const image = images[facing][stride];
      const bob = stride === 0 ? 0 : 1;
      ctx.drawImage(image, x, y + FEET_OFFSET - image.height - bob);
    },
  };
}
