"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine } from "@/game/engine";
import { Input } from "@/game/input";
import { bedroom } from "@/game/maps/bedroom";
import { TRIGGERS, WAKE_UP, type Interaction, type Panel } from "@/game/triggers";
import { DialogBox } from "./DialogBox";
import { InfoPanel } from "./InfoPanel";
import { SkipButton } from "./SkipButton";

/** What is on top of the game. The player can only move when this is null. */
type Overlay = { kind: "fade" } | { kind: "dialog"; interaction: Interaction } | { kind: "panel"; panel: Panel } | null;

const FADE_MS = 700; // matches .fade-in

export default function GameScreen() {
  const container = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [input] = useState(() => new Input());
  const [overlay, setOverlay] = useState<Overlay>({ kind: "fade" });

  useEffect(() => {
    const game = new Engine(canvas.current!, input, bedroom);
    engine.current = game;
    const box = container.current!;
    const observer = new ResizeObserver(() => game.resize(box.clientWidth, box.clientHeight));
    observer.observe(box);
    const detach = input.attach();
    const removeHandler = input.onButton((button) => {
      const trigger = button === "a" ? game.facingTrigger() : undefined;
      if (trigger) setOverlay({ kind: "dialog", interaction: TRIGGERS[trigger]() });
    });
    const wake = setTimeout(() => setOverlay({ kind: "dialog", interaction: WAKE_UP }), FADE_MS);
    game.start();
    return () => {
      clearTimeout(wake);
      removeHandler();
      detach();
      observer.disconnect();
      game.stop();
    };
  }, [input]);

  useEffect(() => {
    if (engine.current) engine.current.frozen = overlay !== null;
  }, [overlay]);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const finishDialog = useCallback(
    (accepted: boolean) =>
      setOverlay((current) => {
        const panel = current?.kind === "dialog" ? current.interaction.panel : undefined;
        return panel && accepted ? { kind: "panel", panel } : null;
      }),
    [],
  );

  return (
    <main ref={container} className="fixed inset-0 overflow-hidden bg-[#101018]">
      <canvas ref={canvas} className="pixelated block" role="img" aria-label="Raul's bedroom, seen from above" />
      {overlay?.kind === "fade" && <div className="fade-in absolute inset-0 bg-black" />}
      {overlay?.kind === "dialog" && (
        <DialogBox
          pages={overlay.interaction.pages}
          confirm={overlay.interaction.confirm}
          input={input}
          onDone={finishDialog}
        />
      )}
      {overlay?.kind === "panel" && <InfoPanel panel={overlay.panel} input={input} onClose={closeOverlay} />}
      <div className="absolute left-3 top-3 z-30">
        <SkipButton />
      </div>
    </main>
  );
}
