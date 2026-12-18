"use client";

import { useState } from "react";
import { SkipButton } from "./SkipButton";
import { TitleScreen } from "./TitleScreen";

export function Game() {
  const [started, setStarted] = useState(false);

  if (!started) return <TitleScreen onStart={() => setStarted(true)} />;

  // Phase 2 replaces this with the bedroom.
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-night p-6 text-center text-ui">
      <p role="status" className="font-pixel text-2xl">The bedroom is still being built.</p>
      <SkipButton />
    </main>
  );
}
