import type { Input } from "./input.ts";
import {
  interactiveAt,
  isSolid,
  mapSize,
  warpAt,
  type Destination,
  type GameMap,
  type MapObject,
  type Spot,
} from "./maps/types.ts";
import { createPlayerSprite } from "./player-sprite.ts";
import { Player } from "./player.ts";
import { PALETTE, renderAllArt, TILE } from "./tiles.ts";
import type { Interaction } from "./triggers.ts";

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
  private player!: Player;
  private map!: GameMap;
  private ground!: HTMLCanvasElement;
  private art = renderAllArt();
  private sprite = createPlayerSprite();
  private ctx: CanvasRenderingContext2D;
  private frame = 0;
  private last = 0;
  private lag = 0;
  private prompting = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private input: Input,
    map: GameMap,
    private onWarp: (to: Destination) => void,
    /** Told whenever pressing A starts or stops being useful. */
    private onPrompt: (visible: boolean) => void,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.load(map);
  }

  /** Switches to a map and puts the player on it. */
  load(map: GameMap, { x, y, facing }: Spot = map.spawn) {
    this.map = map;
    this.ground = this.renderGround(map);
    this.player = new Player(x, y, facing);
    // Otherwise holding "up" through a door would walk straight back out of the next one.
    this.input.releaseAll();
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

  /** What pressing A does right now, if anything. */
  facingInteraction(): Interaction | undefined {
    if (this.frozen || this.player.moving) return undefined;
    return interactiveAt(this.map, ...this.player.ahead)?.interaction;
  }

  private tick() {
    const direction = this.input.readDirection();
    // A step already under way finishes even if the game freezes.
    this.player.update(this.frozen ? null : direction, {
      canEnter: (x, y) => !isSolid(this.map, x, y),
      onArrive: (x, y) => {
        const to = warpAt(this.map, x, y);
        if (!to) return false;
        this.frozen = true;
        this.onWarp(to);
        return true;
      },
    });
    const prompting = this.facingInteraction() !== undefined;
    if (prompting !== this.prompting) {
      this.prompting = prompting;
      this.onPrompt(prompting);
    }
  }

  /** The ground never changes, so it is drawn once per map. */
  private renderGround(map: GameMap): HTMLCanvasElement {
    const { width, height } = mapSize(map);
    const canvas = document.createElement("canvas");
    canvas.width = width * TILE;
    canvas.height = height * TILE;
    const ctx = canvas.getContext("2d")!;
    map.ground.forEach((row, y) =>
      [...row].forEach((char, x) => {
        const { art, edge } = map.legend[char];
        const [left, top] = [x * TILE, y * TILE];
        ctx.drawImage(this.art[art], left, top);
        if (!edge) return;
        const differs = (dx: number, dy: number) => (map.ground[y + dy]?.[x + dx] ?? char) !== char;
        ctx.fillStyle = PALETTE[edge];
        if (differs(0, -1)) ctx.fillRect(left, top, TILE, 2);
        if (differs(0, 1)) ctx.fillRect(left, top + TILE - 2, TILE, 2);
        if (differs(-1, 0)) ctx.fillRect(left, top, 2, TILE);
        if (differs(1, 0)) ctx.fillRect(left + TILE - 2, top, 2, TILE);
      }),
    );
    return canvas;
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

    ctx.drawImage(this.ground, 0, 0);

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
