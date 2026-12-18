"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine } from "@/game/engine";
import { Input } from "@/game/input";
import { MAPS } from "@/game/maps";
import type { Destination } from "@/game/maps/types";
import { wakeUp, type Interaction, type Panel } from "@/game/triggers";
import { DialogBox } from "./DialogBox";
import { InfoPanel } from "./InfoPanel";
import { SkipButton } from "./SkipButton";

/** What is on top of the game. The player can only move when this is null. */
type Overlay =
  | { kind: "fadeIn" }
  | { kind: "fadeOut" }
  | { kind: "dialog"; interaction: Interaction }
  | { kind: "panel"; panel: Panel }
  | null;

// These match .fade-in and .fade-out in globals.css.
const FADE_IN_MS = 400;
const FADE_OUT_MS = 250;

export default function GameScreen() {
  const container = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [input] = useState(() => new Input());
  const [overlay, setOverlay] = useState<Overlay>({ kind: "fadeIn" });
  const [prompting, setPrompting] = useState(false);
  const [place, setPlace] = useState(MAPS.bedroom.label);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const warp = (to: Destination) => {
      setOverlay({ kind: "fadeOut" });
      timer = setTimeout(() => {
        game.load(MAPS[to.map], to.at);
        setPlace(MAPS[to.map].label);
        setOverlay({ kind: "fadeIn" });
        timer = setTimeout(() => setOverlay(null), FADE_IN_MS);
      }, FADE_OUT_MS);
    };

    const game = new Engine(canvas.current!, input, MAPS.bedroom, warp, setPrompting);
    engine.current = game;
    const box = container.current!;
    const observer = new ResizeObserver(() => game.resize(box.clientWidth, box.clientHeight));
    observer.observe(box);
    const detach = input.attach();
    const removeHandler = input.onButton((button) => {
      const interaction = button === "a" ? game.facingInteraction() : undefined;
      if (interaction) setOverlay({ kind: "dialog", interaction });
    });
    timer = setTimeout(() => setOverlay({ kind: "dialog", interaction: wakeUp }), FADE_IN_MS);
    game.start();
    return () => {
      clearTimeout(timer);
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
      <canvas ref={canvas} className="pixelated block" role="img" aria-label={place} />
      {prompting && overlay === null && (
        <button
          type="button"
          onClick={() => input.pressButton("a")}
          className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-lg border-4 border-navy bg-gold px-5 py-1 font-read text-3xl text-navy hover:bg-path"
        >
          Press Z or Enter
        </button>
      )}
      {overlay?.kind === "fadeIn" && <div key="in" className="fade-in absolute inset-0 bg-black" />}
      {overlay?.kind === "fadeOut" && <div key="out" className="fade-out absolute inset-0 bg-black" />}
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
