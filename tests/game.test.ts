import { describe, expect, test } from "vitest";
import { cameraStart, pickScale } from "../game/engine.ts";
import { Input } from "../game/input.ts";
import { isSolid, mapSize, triggerAt } from "../game/maps/types.ts";
import { FRAMES, PLAYER_COLORS } from "../game/player-sprite.ts";
import { DELTAS, Player, STEP_TICKS, TURN_TICKS, type Direction } from "../game/player.ts";
import { ART, PALETTE } from "../game/tiles.ts";
import { toPages } from "../game/triggers.ts";
import { MAPS, WARPS, warpAt } from "../game/warps.ts";

const unknownColors = (grid: string[], palette: Record<string, string>) =>
  [...new Set(grid.join(""))].filter((char) => char !== "." && !palette[char]);

describe("art", () => {
  test.each(Object.entries(ART))("%s is a clean rectangle of known colours", (_, grid) => {
    expect(new Set(grid.map((row) => row.length)).size).toBe(1);
    expect(grid[0].length % 16).toBe(0);
    expect(grid.length % 8).toBe(0);
    expect(unknownColors(grid, PALETTE)).toEqual([]);
  });

  test("every player frame is 20x27 in known colours", () => {
    for (const frames of Object.values(FRAMES)) {
      expect(frames).toHaveLength(3);
      for (const frame of frames) {
        expect(frame).toHaveLength(27);
        expect(frame.filter((row) => row.length !== 20)).toEqual([]);
        expect(unknownColors(frame, PLAYER_COLORS)).toEqual([]);
      }
    }
  });
});

describe("player", () => {
  const run = (player: Player, direction: Direction | null, ticks: number, open = true) => {
    for (let i = 0; i < ticks; i++) player.update(direction, { canEnter: () => open });
  };

  test("a tap in a new direction only turns", () => {
    const player = new Player(1, 1, "down");
    run(player, "right", 1);
    run(player, null, 30);
    expect([player.x, player.y, player.facing]).toEqual([1, 1, "right"]);
  });

  test("holding a new direction turns, then walks", () => {
    const player = new Player(1, 1, "down");
    run(player, "right", 1 + TURN_TICKS);
    expect(player.moving).toBe(false);
    run(player, "right", 1);
    expect(player.moving).toBe(true);
    run(player, null, STEP_TICKS);
    expect([player.x, player.moving]).toEqual([2, false]);
  });

  test("a tap the way you already face walks exactly one tile", () => {
    const player = new Player(1, 1, "down");
    run(player, "down", 1);
    run(player, null, 60);
    expect(player.y).toBe(2);
  });

  test("holding keeps walking without a pause, and corners without stopping", () => {
    const player = new Player(0, 0, "right");
    run(player, "right", 1 + STEP_TICKS * 3);
    expect([player.x, player.moving]).toEqual([3, true]);
    run(player, "down", STEP_TICKS * 2);
    expect([player.x, player.y, player.facing]).toEqual([4, 1, "down"]);
  });

  test("a warp stops the player even while the key is held", () => {
    const player = new Player(0, 0, "right");
    const world = { canEnter: () => true, onArrive: (x: number) => x === 1 };
    for (let i = 0; i < 1 + STEP_TICKS; i++) player.update("right", world);
    expect([player.x, player.moving]).toEqual([1, false]);
  });

  test("a wall blocks movement", () => {
    const player = new Player(1, 1, "up");
    run(player, "up", 60, false);
    expect([player.x, player.y, player.moving]).toEqual([1, 1, false]);
  });
});

test("input: newest key wins and quick taps count once", () => {
  const input = new Input();
  input.press("left");
  input.press("up");
  expect(input.readDirection()).toBe("up");
  input.release("up");
  expect(input.readDirection()).toBe("left");
  input.release("left");
  input.press("down");
  input.release("down");
  expect([input.readDirection(), input.readDirection()]).toEqual(["down", null]);
});

test("input: the newest button handler gets the press", () => {
  const input = new Input();
  const heard: string[] = [];
  input.onButton(() => heard.push("game"));
  const close = input.onButton(() => heard.push("dialog"));
  input.pressButton("a");
  close();
  input.pressButton("a");
  expect(heard).toEqual(["dialog", "game"]);
});

test("camera centres small maps and stops at the edges of big ones", () => {
  expect(cameraStart(200, 160, 80)).toBe(-20);
  expect(cameraStart(100, 480, 10)).toBe(0);
  expect(cameraStart(100, 480, 240)).toBe(190);
  expect(cameraStart(100, 480, 475)).toBe(380);
});

test("scale is a whole number, at least 2", () => {
  expect(pickScale(375, 667, 1)).toBe(2);
  expect(pickScale(1366, 650, 1)).toBe(3);
  expect(pickScale(1920, 911, 1)).toBe(5);
  expect(Number.isInteger(pickScale(1280, 720, 1.5))).toBe(true);
});

test("about text splits into one page per sentence", () => {
  expect(toPages("One. Two, 2.5 apples! Three?")).toEqual(["One.", "Two, 2.5 apples!", "Three?"]);
});

describe.each(Object.values(MAPS).map((map) => [map.id, map] as const))("map %s", (_, map) => {
  const { width, height } = mapSize(map);
  const neighbours = (x: number, y: number) =>
    Object.values(DELTAS).map(([dx, dy]): [number, number] => [x + dx, y + dy]);

  const reachable = new Map<string, [number, number]>();
  const queue: [number, number][] = [[map.spawn.x, map.spawn.y]];
  while (queue.length > 0) {
    const [x, y] = queue.pop()!;
    if (isSolid(map, x, y) || reachable.has(`${x},${y}`)) continue;
    reachable.set(`${x},${y}`, [x, y]);
    queue.push(...neighbours(x, y));
  }

  test("rows are equal length and use known tiles", () => {
    expect(map.ground.every((row) => row.length === width)).toBe(true);
    expect([...map.ground.join("")].every((char) => map.legend[char])).toBe(true);
  });

  test("the spawn is free and nobody can leave the map", () => {
    expect(isSolid(map, map.spawn.x, map.spawn.y)).toBe(false);
    for (const [x, y] of [[-1, 3], [width, 3], [3, -1], [3, height]]) expect(isSolid(map, x, y)).toBe(true);
  });

  test("every warp can be reached and lands on a free tile that is not another warp", () => {
    expect(WARPS[map.id].length).toBeGreaterThan(0);
    for (const { x, y, to } of WARPS[map.id]) {
      expect(reachable.has(`${x},${y}`)).toBe(true);
      expect(isSolid(MAPS[to.map], to.x, to.y)).toBe(false);
      expect(warpAt(to.map, to.x, to.y)).toBeUndefined();
    }
  });

  test("every interactable can be reached", () => {
    const touched = new Set<string>();
    for (const [x, y] of reachable.values()) {
      for (const [nx, ny] of neighbours(x, y)) {
        const trigger = triggerAt(map, nx, ny);
        if (trigger) touched.add(trigger);
      }
    }
    expect(touched).toEqual(new Set(map.objects.flatMap((object) => object.trigger ?? [])));
  });
});
