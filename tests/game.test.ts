import { describe, expect, test } from "vitest";
import { achievements, education, experience, projects } from "../content/portfolio.ts";
import { cameraStart, pickScale } from "../game/engine.ts";
import { Input, padDirection } from "../game/input.ts";
import { FRAMES, PLAYER_COLORS } from "../game/player-sprite.ts";
import { DELTAS, Player, STEP_TICKS, TURN_TICKS, type Direction } from "../game/player.ts";
import { bedroom, isSolid, roomSize, sectionAt } from "../game/room.ts";
import { SECTION_IDS, SECTIONS, turnSlide } from "../game/sections.ts";
import { ART, CASE_SLOTS, PALETTE, trophyCase } from "../game/tiles.ts";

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
    for (let i = 0; i < ticks; i++) player.update(direction, () => open);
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

test("touch pad: the stronger axis wins and the middle does nothing", () => {
  expect([padDirection(40, 10), padDirection(-40, 10), padDirection(5, -50), padDirection(5, 50)]).toEqual([
    "right",
    "left",
    "up",
    "down",
  ]);
  expect(padDirection(4, 4)).toBeNull();
});

test("the menu lists every section once", () => {
  expect([...SECTION_IDS].sort()).toEqual(Object.keys(SECTIONS).sort());
});

test("camera centres small rooms and stops at the edges of big ones", () => {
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

test("the trophy case shows one trophy per achievement, up to its six slots", () => {
  const bases = (count: number) => trophyCase(count).join("").match(/zzzz/g)?.length ?? 0;
  expect([0, 1, 3, 6, 9].map(bases)).toEqual([0, 1, 3, CASE_SLOTS, CASE_SLOTS]);
});

describe("bedroom", () => {
  const { width, height } = roomSize(bedroom);
  const neighbours = (x: number, y: number) =>
    Object.values(DELTAS).map(([dx, dy]): [number, number] => [x + dx, y + dy]);

  /** Every tile the player can walk to from the spawn. */
  const walkable = new Map<string, [number, number]>();
  const queue: [number, number][] = [[bedroom.spawn.x, bedroom.spawn.y]];
  while (queue.length > 0) {
    const [x, y] = queue.pop()!;
    if (isSolid(bedroom, x, y) || walkable.has(`${x},${y}`)) continue;
    walkable.set(`${x},${y}`, [x, y]);
    queue.push(...neighbours(x, y));
  }

  test("rows are equal length and use known tiles", () => {
    expect(bedroom.ground.every((row) => row.length === width)).toBe(true);
    expect([...bedroom.ground.join("")].every((char) => bedroom.legend[char])).toBe(true);
  });

  test("the spawn is free and nobody can leave the room", () => {
    expect(walkable.size).toBeGreaterThan(30);
    for (const [x, y] of [[-1, 3], [width, 3], [3, -1], [3, height]]) expect(isSolid(bedroom, x, y)).toBe(true);
  });

  test("every part of the portfolio can be reached by walking", () => {
    const reached = [...walkable.values()].flatMap(([x, y]) => neighbours(x, y)).map(([x, y]) => sectionAt(bedroom, x, y));
    expect(new Set(reached.filter(Boolean))).toEqual(new Set(Object.keys(SECTIONS)));
  });

  test("the PC and the phone share a desk but open different sections", () => {
    expect([sectionAt(bedroom, 3, 2), sectionAt(bedroom, 4, 2)]).toEqual(["projects", "contact"]);
  });
});

describe("slides", () => {
  const titles = (id: keyof typeof SECTIONS) => SECTIONS[id].slides.map((slide) => slide.title);

  test("one slide per item in the content file, in order", () => {
    expect(titles("projects")).toEqual(projects.map((item) => item.name));
    expect(titles("experience")).toEqual(experience.map((item) => item.role));
    expect(titles("education")).toEqual(education.map((item) => item.school));
    expect(titles("achievements")).toEqual(achievements.map((item) => item.title));
  });

  test("the arrows loop around at both ends", () => {
    expect(turnSlide(0, 1, 4)).toBe(1);
    expect(turnSlide(3, 1, 4)).toBe(0);
    expect(turnSlide(0, -1, 4)).toBe(3);
  });

  test("no unfinished text reaches a slide", () => {
    expect(JSON.stringify(SECTIONS)).not.toContain("TODO");
  });
});
