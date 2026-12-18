"use client";

import { useRef, type PointerEvent } from "react";
import type { Button, Input } from "@/game/input";
import { padDirection } from "@/game/input";
import type { Direction } from "@/game/player";

/** One pad rather than four buttons, so a thumb can slide between directions. */
export function DPad({ input, className }: { input: Input; className: string }) {
  const held = useRef<Direction | null>(null);

  const hold = (direction: Direction | null) => {
    if (direction === held.current) return;
    if (held.current) input.release(held.current);
    if (direction) input.press(direction);
    held.current = direction;
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    hold(padDirection(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2));
  };

  return (
    <div className={className}>
      {/* Hidden from screen readers: the menu opens everything without walking. */}
      <div
        aria-hidden="true"
        data-testid="dpad"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
        onPointerUp={() => hold(null)}
        onPointerCancel={() => hold(null)}
        onLostPointerCapture={() => hold(null)}
        onContextMenu={(event) => event.preventDefault()}
        className="size-36 touch-none select-none"
      >
        <svg viewBox="0 0 36 36" className="size-full" shapeRendering="crispEdges">
          <path d="M12 0h12v12h12v12H24v12H12V24H0V12h12z" fill="#404858" />
          <path d="M13 1h10v12h12v10H23v12H13V23H1V13h12z" fill="#f8f8f8" />
          <path d="M17 4h2v2h2v2h2v2H13V8h2V6h2zM13 26h10v2h-2v2h-2v2h-2v-2h-2v-2h-2zM4 17h2v-2h2v-2h2v10H8v-2H6v-2H4zM32 17h-2v-2h-2v-2h-2v10h2v-2h2v-2h2z" fill="#182878" />
        </svg>
      </div>
    </div>
  );
}

export function ActionButtons({ input, className }: { input: Input; className: string }) {
  const button = (name: Button, label: string, color: string) => (
    <button
      type="button"
      aria-label={label}
      // Touch browsers send no click while another finger holds the pad. Cancelling the
      // click also stops it from landing on whatever just opened under the finger.
      onTouchEnd={(event) => {
        event.preventDefault();
        input.pressButton(name);
      }}
      onClick={() => input.pressButton(name)}
      onContextMenu={(event) => event.preventDefault()}
      className={`${color} size-16 touch-none select-none rounded-full border-4 border-navy font-title text-lg text-navy active:bg-path`}
    >
      {name.toUpperCase()}
    </button>
  );
  return (
    <div className={className}>
      <div className="flex gap-3 pb-2 landscape:flex-col-reverse">
        {button("b", "B: back", "bg-ui self-end")}
        {button("a", "A: look or continue", "bg-gold mb-8 landscape:mb-0")}
      </div>
    </div>
  );
}
