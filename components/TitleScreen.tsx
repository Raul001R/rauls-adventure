"use client";

import { useEffect } from "react";
import { profile } from "@/content/portfolio";
import { SkipButton } from "./SkipButton";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      // A focused link or button handles its own key press.
      if (event.target instanceof Element && event.target.closest("a, button")) return;
      event.preventDefault();
      onStart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onStart]);

  return (
    <main className="flex min-h-dvh items-center justify-center overflow-hidden bg-night px-6 py-4 text-ui md:py-8">
      <div className="flex w-full max-w-5xl flex-col items-center justify-between gap-5 md:flex-row landscape:flex-row">
        <div className="flex flex-col items-center gap-5 text-center md:items-start md:gap-8 md:text-left">
          <h1 className="font-title text-3xl leading-snug text-path sm:text-4xl lg:text-5xl lg:leading-snug">
            Raul&apos;s
            <br />
            Adventure
          </h1>
          <p className="font-pixel text-lg sm:text-xl">
            {profile.name}
            <br />
            {profile.title}
          </p>
          <p className="blink font-title text-sm" aria-hidden="true">PRESS START</p>
          <div className="flex flex-wrap justify-center gap-4 md:justify-start">
            <button
              type="button"
              onClick={onStart}
              className="cursor-pointer rounded-lg border-4 border-path bg-path px-8 py-3 font-pixel text-lg text-outline hover:bg-ui focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ui"
            >
              Start
            </button>
            <SkipButton />
          </div>
          <noscript>
            <p className="font-pixel">The game needs JavaScript. The classic view works without it.</p>
          </noscript>
        </div>
        {/* next/image would resample the sprite and blur it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sprites/trainer-pixel.png"
          alt="Pixel art of Raul in glasses, a white tee and jeans, holding up a ball"
          width={111}
          height={231}
          className="trainer-sprite pixelated idle-bob shrink-0"
        />
      </div>
    </main>
  );
}
