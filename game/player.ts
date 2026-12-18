export type Direction = "up" | "down" | "left" | "right";

export const DELTAS: Record<Direction, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

/** At 60 ticks a second, 9 ticks is the 150 ms step and 6 ticks is the pause after turning. */
export const STEP_TICKS = 9;
export const TURN_TICKS = 6;

export type World = {
  canEnter: (x: number, y: number) => boolean;
  /** Called after each step. Return true to stop the player there. */
  onArrive?: (x: number, y: number) => boolean;
};

export class Player {
  moving = false;
  private ticks = 0;
  private turnTicks = 0;
  private steps = 0;

  constructor(
    public x: number,
    public y: number,
    public facing: Direction,
  ) {}

  /** Tile the player is looking at. */
  get ahead(): [number, number] {
    const [dx, dy] = DELTAS[this.facing];
    return [this.x + dx, this.y + dy];
  }

  /** Position in tiles, including the part-finished step. */
  get position(): [number, number] {
    if (!this.moving) return [this.x, this.y];
    const [dx, dy] = DELTAS[this.facing];
    const progress = this.ticks / STEP_TICKS;
    return [this.x + dx * progress, this.y + dy * progress];
  }

  get stride(): 0 | 1 | 2 {
    if (!this.moving || this.ticks > STEP_TICKS / 2) return 0;
    return this.steps % 2 === 0 ? 1 : 2;
  }

  /** Advances one tick. `direction` is the one being held, if any. */
  update(direction: Direction | null, world: World) {
    let arrived = false;
    if (this.moving) {
      if (++this.ticks < STEP_TICKS) return;
      [this.x, this.y] = this.ahead;
      this.moving = false;
      arrived = true;
      if (world.onArrive?.(this.x, this.y)) return;
    }
    if (!direction) {
      this.turnTicks = 0;
      return;
    }
    if (direction !== this.facing) {
      this.facing = direction;
      // From a standstill, turn in place first. Mid-walk, corner without stopping.
      if (!arrived) {
        this.turnTicks = TURN_TICKS;
        return;
      }
    }
    if (this.turnTicks > 0) {
      this.turnTicks--;
      return;
    }
    if (world.canEnter(...this.ahead)) {
      this.moving = true;
      this.ticks = 0;
      this.steps++;
    }
  }
}
