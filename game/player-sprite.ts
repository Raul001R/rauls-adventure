import type { Direction } from "./player.ts";
import { flipGrid, renderGrid, TILE } from "./tiles.ts";

/** 0 is standing; 1 and 2 are alternate feet forward. */
export type Stride = 0 | 1 | 2;

export interface PlayerSprite {
  /** Draws the player standing on the tile whose top-left pixel is (x, y). */
  draw(ctx: CanvasRenderingContext2D, x: number, y: number, facing: Direction, stride: Stride): void;
}

export const PLAYER_COLORS: Record<string, string> = {
  k: "#2b2b2b", // outline and glasses
  h: "#332b30", // hair
  H: "#564a51", // hair highlight
  s: "#d08850", // skin
  S: "#a86038", // skin shade
  w: "#f8f8f8", // tee and lenses
  W: "#ccc8d8", // tee shade
  j: "#6890b8", // jeans
  J: "#4a6890", // jeans shade
};

// The afro is the same from every side: wide, spiky, and stopping at the ears.
const AFRO = [
  "......kk...kk.......",
  "...kk.khhk.khhkkk...",
  "...khkhhhkkhhhhhk...",
  ".kkkhhhhhhhhhhhhkk..",
  ".khhhhHhhhHhhhhhhhk.",
  "..khHhhHhhhHhhhhhk..",
  "kkhhhHhhhhhhhHhhhhkk",
  "khhHhhhhhhhhhhhhHhhk",
];
const TORSO = [
  "....kwwwwwwwwwwk....",
  "....kwwwwwwwwwwk....",
  "....kskwwwwwwksk....",
  "....kskwwwwwwksk....",
  "....kskWWWWWWksk....",
  ".....kkjjjjjjkk.....",
];
const FRONT = [
  ...AFRO,
  ".khhhhhshhshhhhhhhk.",
  ".khhhhsssshssshhhhk.",
  "..khhkkkksskkkkhhk..",
  "..kkskwwkkkkwwkskk..",
  "..kSskwkksskkwksSk..",
  "...kkkkkksskkkkkk...",
  "....kssssSSssssk....",
  ".....kksskksskk.....",
  ".....kkwwsswwkk.....",
  ...TORSO,
];
const BACK = [
  ...AFRO,
  ".khhhhhhhhhhhhhhhhk.",
  ".khhhhHhhhhhhHhhhhk.",
  "..khhhhhhhhhhhhhhk..",
  "..kkhhhhhhhhhhhhkk..",
  "..kSkhhhhhhhhhhkSk..",
  "...kkkhhhhhhhhkkk...",
  "......kkhhhhkk......",
  ".......kssssk.......",
  ".....kkwwwwwwkk.....",
  ...TORSO,
];
const SIDE = [
  ...AFRO,
  ".khshhhhhhhhhhhhhhk.",
  ".ksssshhhhhhhhhhhhk.",
  "..kkkkkkkkkhhhhhhk..",
  "..kwwkkkkssShhhhhk..",
  "..kwkkssssSshhhhk...",
  "..kkkksssssshhhk....",
  "...kSssssssskkk.....",
  "....kkksssSkk.......",
  "......kkwwwkk.......",
  "......kwwwwwwk......",
  "......kwwwwwwk......",
  "......kwksskwk......",
  "......kwksskwk......",
  "......kWksskWk......",
  "......kjjkkjjk......",
];

const LEGS_STAND = ["......kjjkkjjk......", "......kjJkkJjk......", ".....kwwwkkwwwk.....", ".....kkkk..kkkk....."];
const LEGS_STEP = ["......kjjkkjjk......", ".....kwwwkkJjk......", ".....kkkk.kwwwk.....", "..........kkkkk....."];
const SIDE_STAND = ["......kjjjjjjk......", "......kkjjJJkk......", ".....kwwwwwwk.......", ".....kkkkkkkk......."];
const SIDE_STEP = ["......kjjjjjjk......", ".....kjjjkkJJJk.....", "....kwwwk..kwwwk....", "....kkkkk..kkkkk...."];

const left = [[...SIDE, ...SIDE_STAND], [...SIDE, ...SIDE_STEP], [...SIDE, ...SIDE_STEP]];

/** One 20x27 frame per stride, for each direction. */
export const FRAMES: Record<Direction, string[][]> = {
  down: [[...FRONT, ...LEGS_STAND], [...FRONT, ...LEGS_STEP], [...FRONT, ...flipGrid(LEGS_STEP)]],
  up: [[...BACK, ...LEGS_STAND], [...BACK, ...LEGS_STEP], [...BACK, ...flipGrid(LEGS_STEP)]],
  left,
  right: left.map(flipGrid),
};

const TILE_CENTER = TILE / 2;
const FEET_OFFSET = 14;

export function createPlayerSprite(): PlayerSprite {
  const images = Object.fromEntries(
    Object.entries(FRAMES).map(([facing, grids]) => [facing, grids.map((grid) => renderGrid(grid, PLAYER_COLORS))]),
  ) as Record<Direction, HTMLCanvasElement[]>;
  return {
    draw(ctx, x, y, facing, stride) {
      const image = images[facing][stride];
      const bob = stride === 0 ? 0 : 1;
      ctx.drawImage(image, x + TILE_CENTER - image.width / 2, y + FEET_OFFSET - image.height - bob);
    },
  };
}
