"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine } from "@/game/engine";
import { Input } from "@/game/input";
import { bedroom } from "@/game/room";
import { SECTIONS, WAKE_UP, type SectionId } from "@/game/sections";
import { DialogBox } from "./DialogBox";
import { SectionPanel } from "./SectionPanel";
import { SkipButton } from "./SkipButton";

/** What is on top of the game. The player can only move when this is null. */
type Overlay = { kind: "fadeIn" } | { kind: "dialog" } | { kind: "section"; id: SectionId } | null;

const FADE_IN_MS = 400; // matches .fade-in in globals.css

export default function GameScreen() {
  const container = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [input] = useState(() => new Input());
  const [overlay, setOverlay] = useState<Overlay>({ kind: "fadeIn" });
  const [nearby, setNearby] = useState<SectionId | null>(null);

  useEffect(() => {
    const game = new Engine(canvas.current!, input, bedroom, setNearby);
    engine.current = game;
    const box = container.current!;
    const observer = new ResizeObserver(() => game.resize(box.clientWidth, box.clientHeight));
    observer.observe(box);
    const detach = input.attach();
    const removeHandler = input.onButton((button) => {
      const id = button === "a" ? game.facingSection() : null;
      if (id) setOverlay({ kind: "section", id });
    });
    const timer = setTimeout(() => setOverlay({ kind: "dialog" }), FADE_IN_MS);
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
  return (
    <main ref={container} className="fixed inset-0 overflow-hidden bg-[#101018]">
      <canvas ref={canvas} className="pixelated block" role="img" aria-label={bedroom.label} />
      {nearby && overlay === null && (
        <button
          type="button"
          onClick={() => input.pressButton("a")}
          className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-lg border-4 border-navy bg-gold px-4 py-1 font-read text-2xl text-navy hover:bg-path sm:text-3xl"
        >
          {SECTIONS[nearby].label}: press Z or Enter
        </button>
      )}
      {overlay?.kind === "fadeIn" && <div className="fade-in absolute inset-0 bg-black" />}
      {overlay?.kind === "dialog" && <DialogBox pages={WAKE_UP} input={input} onDone={closeOverlay} />}
      {overlay?.kind === "section" && (
        <SectionPanel section={SECTIONS[overlay.id]} input={input} onClose={closeOverlay} />
      )}
      <div className="absolute left-3 top-3 z-30">
        <SkipButton />
      </div>
    </main>
  );
}
