import type { Direction } from "./player.ts";

export type Button = "a" | "b";

const DIRECTIONS: Record<string, Direction> = {
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
};
const BUTTONS: Record<string, Button> = { z: "a", enter: "a", " ": "a", x: "b", escape: "b" };

/** Which way a thumb is pushing, measured from the middle of the pad. */
export function padDirection(dx: number, dy: number): Direction | null {
  if (Math.hypot(dx, dy) < 10) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "up" : "down";
}

/** Turns keys and touch controls into a held direction plus A/B presses. */
export class Input {
  private held: Direction[] = [];
  private tapped: Direction | null = null;
  private handlers: ((button: Button) => void)[] = [];

  /** Call once per tick. A tap shorter than a tick still counts once. */
  readDirection(): Direction | null {
    const direction = this.held.at(-1) ?? this.tapped;
    this.tapped = null;
    return direction;
  }

  press(direction: Direction) {
    this.release(direction);
    this.held.push(direction);
    this.tapped = direction;
  }

  release(direction: Direction) {
    this.held = this.held.filter((other) => other !== direction);
  }

  /** Forgets held keys, so each has to be pressed again. */
  releaseAll() {
    this.held = [];
    this.tapped = null;
  }

  /** The newest handler gets every A/B press until it is removed. */
  onButton(handler: (button: Button) => void): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((other) => other !== handler);
    };
  }

  pressButton(button: Button) {
    this.handlers.at(-1)?.(button);
  }

  /** Starts listening to the keyboard. Returns a function that stops. */
  attach(): () => void {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const direction = DIRECTIONS[key];
      const button = BUTTONS[key];
      if (!direction && !button) return;
      // Enter and Space belong to a focused link or button.
      const onControl = event.target instanceof Element && event.target.closest("a, button");
      if (onControl && (key === "enter" || key === " ")) return;
      // Inside an open panel the arrow keys scroll the text and switch slides.
      if (direction && event.target instanceof Element && event.target.closest("[role=dialog]")) return;
      event.preventDefault();
      if (event.repeat) return;
      if (direction) this.press(direction);
      else this.pressButton(button);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const direction = DIRECTIONS[event.key.toLowerCase()];
      if (direction) this.release(direction);
    };
    const onBlur = () => this.releaseAll();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }
}
