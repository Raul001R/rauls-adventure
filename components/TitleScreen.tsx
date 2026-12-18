"use client";

import { useEffect } from "react";
import { profile } from "@/content/portfolio";
import { SkipButton } from "./SkipButton";

// Clustered around the ball he is holding up.
const SPARKLES = [
  { left: "-12%", top: "12%", animationDelay: "0s" },
  { left: "6%", top: "7%", animationDelay: "-0.5s" },
  { left: "-20%", top: "26%", animationDelay: "-0.9s" },
  { left: "-6%", top: "38%", animationDelay: "-1.3s" },
];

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

  // The art is pre-scaled pixel art; next/image would resample and blur it.
  /* eslint-disable @next/next/no-img-element */
  return (
    <main className="title-screen relative flex min-h-dvh flex-col overflow-hidden text-navy">
      <div className="clouds clouds-far" aria-hidden="true" />
      <div className="clouds clouds-near" aria-hidden="true" />
      <div className="cloud-floor" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-2 px-4 pt-2 md:flex-row md:justify-between md:px-8 landscape:flex-row landscape:justify-between">
        <div className="flex flex-col items-center gap-2.5 text-center md:gap-6">
          <h1>
            <img src="/title/logo.png" alt="Raul's Adventure" width={160} height={76} className="title-logo pixelated" />
          </h1>
          <p className="flex gap-3 font-title text-xs text-gold md:text-base">
            <span className="bg-bronze px-2 py-1">PORTFOLIO</span>
            <span className="bg-bronze px-2 py-1">VERSION</span>
          </p>
          <p className="blink font-title text-sm md:mt-4 md:text-lg" aria-hidden="true">PRESS START</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="cursor-pointer rounded-lg border-4 border-navy bg-gold px-8 py-3 font-pixel text-lg text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-outline"
            >
              Start
            </button>
            <SkipButton />
          </div>
          <noscript>
            <p className="font-pixel">The game needs JavaScript. The classic view works without it.</p>
          </noscript>
        </div>

        <div className="relative shrink-0">
          <img
            src="/sprites/trainer-pixel.png"
            alt="Pixel art of Raul in glasses, a white tee and jeans, holding up a ball"
            width={111}
            height={231}
            className="trainer-sprite pixelated idle-bob"
          />
          {SPARKLES.map((style) => (
            <img key={style.animationDelay} src="/title/sparkle.png" alt="" className="sparkle pixelated" style={style} />
          ))}
        </div>
      </div>

      <p className="relative px-2 py-2 text-center font-title text-[8px] leading-relaxed text-outline sm:text-xs">
        &copy;2026 {profile.name.toUpperCase()}
        <span className="block">{profile.title}</span>
      </p>
    </main>
  );
}
