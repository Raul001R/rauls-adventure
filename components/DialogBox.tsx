"use client";

import { useCallback, useEffect, useState } from "react";
import type { Input } from "@/game/input";

const MS_PER_CHAR = 25; // 40 characters a second

export function DialogBox({ pages, input, onDone }: { pages: string[]; input: Input; onDone: () => void }) {
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(0);
  const text = pages[page];
  const typing = shown < text.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text.length);
      return;
    }
    const started = performance.now();
    const timer = setInterval(() => {
      const count = Math.floor((performance.now() - started) / MS_PER_CHAR);
      setShown((current) => Math.min(Math.max(current, count), text.length));
      if (count >= text.length) clearInterval(timer);
    }, MS_PER_CHAR);
    return () => clearInterval(timer);
  }, [text]);

  const advance = useCallback(() => {
    if (typing) setShown(text.length);
    else if (page === pages.length - 1) onDone();
    else {
      setPage(page + 1);
      setShown(0);
    }
  }, [typing, text, page, pages.length, onDone]);

  useEffect(() => input.onButton(advance), [input, advance]);

  return (
    <div className="absolute inset-x-0 bottom-0 z-20 p-3 sm:p-6">
      <div
        onClick={advance}
        className="relative mx-auto min-h-28 max-w-3xl cursor-pointer rounded-xl border-4 border-ui-border bg-ui p-4 pr-10 font-read text-2xl leading-snug text-outline shadow-[inset_0_0_0_3px_#a8b0b8] sm:min-h-32 sm:p-6 sm:pr-12 sm:text-3xl sm:leading-snug"
      >
        {/* Screen readers get the whole line at once, not letter by letter. */}
        <p className="sr-only" aria-live="polite">{text}</p>
        <p aria-hidden="true">{text.slice(0, shown)}</p>
        {!typing && (
          <span
            aria-hidden="true"
            className="blink absolute bottom-4 right-5 border-x-8 border-t-8 border-x-transparent border-t-roof-red"
          />
        )}
      </div>
    </div>
  );
}
