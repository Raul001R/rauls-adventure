"use client";

import { useEffect, useRef, useState } from "react";
import type { Input } from "@/game/input";
import { SECTION_IDS, SECTIONS, turnSlide, type SectionId } from "@/game/sections";

type Props = { start: SectionId | null; input: Input; onPick: (id: SectionId) => void; onClose: () => void };

const STEPS: Record<string, number> = { arrowup: -1, w: -1, arrowdown: 1, s: 1 };

/** Every section in one list, so nobody has to walk to find something. */
export function MenuPanel({ start, input, onPick, onClose }: Props) {
  const [index, setIndex] = useState(start ? SECTION_IDS.indexOf(start) : 0);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => items.current[index]?.focus(), [index]);

  useEffect(
    () => input.onButton((button) => (button === "a" ? onPick(SECTION_IDS[index]) : onClose())),
    [input, index, onPick, onClose],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const step = STEPS[event.key.toLowerCase()];
      if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      setIndex((current) => turnSlide(current, step, SECTION_IDS.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 px-3 pb-3 pt-20 short:pt-16"
    >
      <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-xl border-4 border-ui-border bg-ui p-4 text-outline short:max-w-xl short:p-2">
        <h2 className="mb-3 font-title text-sm short:sr-only">MENU</h2>
        <ul className="grid gap-2 short:grid-cols-2">
          {SECTION_IDS.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                ref={(element) => {
                  items.current[i] = element;
                }}
                onFocus={() => setIndex(i)}
                onClick={() => onPick(id)}
                className="w-full cursor-pointer rounded-lg border-4 border-ui-border px-4 py-2 text-left font-pixel text-xl hover:bg-path focus:border-navy focus:bg-gold focus:text-navy focus:outline-none short:py-1"
              >
                {SECTIONS[id].label}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full cursor-pointer rounded-lg px-4 py-2 font-pixel text-lg underline underline-offset-4 hover:bg-path focus-visible:outline-4 focus-visible:outline-outline short:mt-1 short:py-1"
        >
          Back to the room
        </button>
      </div>
    </div>
  );
}
