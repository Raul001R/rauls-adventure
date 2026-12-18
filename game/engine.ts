import type { Input } from "./input.ts";
import { isSolid, mapSize, triggerAt, type GameMap, type MapObject } from "./maps/types.ts";
import { createPlayerSprite } from "./player-sprite.ts";
import { Player } from "./player.ts";
import { renderAllArt, TILE } from "./tiles.ts";
import type { TriggerId } from "./triggers.ts";

const TICK_MS = 1000 / 60;
/** The scale is the largest whole number that still shows at least this much. */
const MIN_VIEW = { width: 15 * TILE, height: 11 * TILE };

/** Whole-number scale in physical pixels, so art stays crisp on any display. */
export function pickScale(width: number, height: number, pixelRatio: number): number {
  const fit = Math.floor(Math.min((width * pixelRatio) / MIN_VIEW.width, (height * pixelRatio) / MIN_VIEW.height));
  return Math.max(Math.round(2 * pixelRatio), fit);
}

/** Camera start along one axis: centres small maps, otherwise follows and stops at the edges. */
export function cameraStart(view: number, map: number, focus: number): number {
  if (map <= view) return Math.round((map - view) / 2);
  return Math.round(Math.min(Math.max(focus - view / 2, 0), map - view));
}

export class Engine {
  /** True while a dialog, panel or fade is up. */
  frozen = true;
  private player: Player;
  private art = renderAllArt();
  private sprite = createPlayerSprite();
  private ctx: CanvasRenderingContext2D;
  private frame = 0;
  private last = 0;
  private lag = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private input: Input,
    private map: GameMap,
  ) {
    this.ctx = canvas.getContext("2d")!;
    const { x, y, facing } = map.spawn;
    this.player = new Player(x, y, facing);
  }

  start() {
    this.last = performance.now();
    const loop = (now: number) => {
      // After a hidden tab, skip ahead instead of replaying the missed time.
      this.lag += Math.min(Math.max(now - this.last, 0), 250);
      this.last = now;
      for (; this.lag >= TICK_MS; this.lag -= TICK_MS) this.tick();
      this.draw();
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  resize(width: number, height: number) {
    const pixelRatio = window.devicePixelRatio || 1;
    const scale = pickScale(width, height, pixelRatio);
    this.canvas.width = Math.ceil((width * pixelRatio) / scale);
    this.canvas.height = Math.ceil((height * pixelRatio) / scale);
    this.canvas.style.width = `${(this.canvas.width * scale) / pixelRatio}px`;
    this.canvas.style.height = `${(this.canvas.height * scale) / pixelRatio}px`;
    this.draw();
  }

  /** The trigger on the tile the player faces, if there is one. */
  facingTrigger(): TriggerId | undefined {
    if (this.frozen || this.player.moving) return undefined;
    return triggerAt(this.map, ...this.player.ahead);
  }

  private tick() {
    const direction = this.input.readDirection();
    // A step already under way finishes even if the game freezes.
    this.player.update(this.frozen ? null : direction, (x, y) => !isSolid(this.map, x, y));
  }

  private draw() {
    const { ctx, canvas, map, player } = this;
    const size = mapSize(map);
    const [px, py] = player.position.map((value) => Math.round(value * TILE));
    const left = cameraStart(canvas.width, size.width * TILE, px + TILE / 2);
    const top = cameraStart(canvas.height, size.height * TILE, py + TILE / 2);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#101018";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, -left, -top);

    map.ground.forEach((row, y) =>
      [...row].forEach((char, x) => ctx.drawImage(this.art[map.legend[char].art], x * TILE, y * TILE)),
    );

    // Solid things lower on the map stand in front of the player.
    const inFront = (object: MapObject) => object.solidRows > 0 && object.y * TILE > py;
    for (const object of map.objects) if (!inFront(object)) this.drawObject(object);
    this.sprite.draw(ctx, px, py, player.facing, player.stride);
    for (const object of map.objects) if (inFront(object)) this.drawObject(object);
  }

  private drawObject(object: MapObject) {
    const image = this.art[object.art];
    this.ctx.drawImage(image, object.x * TILE, (object.y + 1) * TILE - image.height - (object.lift ?? 0));
  }
}
