"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine } from "@/game/engine";
import { Input } from "@/game/input";
import { bedroom } from "@/game/room";
import { SECTIONS, wakeUp, type SectionId } from "@/game/sections";
import { DialogBox } from "./DialogBox";
import { MenuPanel } from "./MenuPanel";
import { SectionPanel } from "./SectionPanel";
import { SkipButton } from "./SkipButton";
import { ActionButtons, DPad } from "./TouchControls";

/** What is on top of the game. The player can only move when this is null. */
type Overlay =
  | { kind: "fadeIn" }
  | { kind: "dialog" }
  | { kind: "menu"; start: SectionId | null }
  | { kind: "section"; id: SectionId; fromMenu: boolean }
  | null;

const FADE_IN_MS = 400; // matches .fade-in in globals.css

const toggleMenu = (overlay: Overlay): Overlay => {
  if (overlay?.kind === "fadeIn") return overlay;
  if (overlay?.kind === "menu") return null;
  return { kind: "menu", start: overlay?.kind === "section" ? overlay.id : null };
};

export default function GameScreen() {
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [input] = useState(() => new Input());
  const [overlay, setOverlay] = useState<Overlay>({ kind: "fadeIn" });
  const [nearby, setNearby] = useState<SectionId | null>(null);
  // Touch laptops start without the pad and get it on their first touch.
  const [touch, setTouch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    const game = new Engine(canvas.current!, input, bedroom, setNearby);
    engine.current = game;
    const box = view.current!;
    const observer = new ResizeObserver(() => game.resize(box.clientWidth, box.clientHeight));
    observer.observe(box);
    const detach = input.attach();
    const removeHandler = input.onButton((button) => {
      const id = button === "a" ? game.facingSection() : null;
      if (id) setOverlay({ kind: "section", id, fromMenu: false });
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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "m" || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      setOverlay(toggleMenu);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (engine.current) engine.current.frozen = overlay !== null;
  }, [overlay]);

  const closeOverlay = useCallback(() => setOverlay(null), []);
  const pick = useCallback((id: SectionId) => setOverlay({ kind: "section", id, fromMenu: true }), []);
  // A section opened from the menu goes back to the menu.
  const closeSection = useCallback(
    () =>
      setOverlay((current) =>
        current?.kind === "section" && current.fromMenu ? { kind: "menu", start: current.id } : null,
      ),
    [],
  );

  return (
    <main
      onTouchStart={() => setTouch(true)}
      className="fixed inset-0 grid grid-cols-2 grid-rows-[minmax(0,1fr)_auto] overflow-hidden overscroll-none bg-[#101018] landscape:grid-cols-[auto_minmax(0,1fr)_auto] landscape:grid-rows-[minmax(0,1fr)]"
    >
      {/* Held upright, the controls go under the game. Held sideways, they go on each side. */}
      <div
        ref={view}
        className="relative col-span-2 min-w-0 touch-none overflow-hidden landscape:col-span-1 landscape:col-start-2 landscape:row-start-1"
      >
        <canvas ref={canvas} className="pixelated block" role="img" aria-label={bedroom.label} />
        {nearby && overlay === null && (
          <button
            type="button"
            onClick={() => input.pressButton("a")}
            className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-lg border-4 border-navy bg-gold px-4 py-1 font-read text-2xl text-navy hover:bg-path sm:text-3xl short:bottom-2 short:text-2xl"
          >
            {SECTIONS[nearby].label}: press {touch ? "A" : "Z or Enter"}
          </button>
        )}
        {overlay?.kind === "dialog" && <DialogBox pages={wakeUp(touch)} input={input} onDone={closeOverlay} />}
      </div>

      {touch && (
        <>
          <DPad input={input} className="self-end p-4 landscape:col-start-1 landscape:row-start-1 landscape:p-2" />
          <ActionButtons
            input={input}
            className="self-end justify-self-end p-4 landscape:col-start-3 landscape:row-start-1 landscape:px-6 landscape:py-2"
          />
        </>
      )}

      {overlay?.kind === "fadeIn" && <div className="fade-in absolute inset-0 bg-black" />}
      {overlay?.kind === "menu" && (
        <MenuPanel start={overlay.start} input={input} onPick={pick} onClose={closeOverlay} />
      )}
      {overlay?.kind === "section" && (
        <SectionPanel section={SECTIONS[overlay.id]} input={input} onClose={closeSection} />
      )}
      <div className="pointer-events-none absolute inset-x-2 top-2 z-30 flex items-start justify-between *:pointer-events-auto sm:inset-x-3 sm:top-3">
        <SkipButton />
        <button
          type="button"
          aria-keyshortcuts="m"
          onClick={(event) => {
            // Otherwise the next Enter would press this button instead of reaching the game.
            event.currentTarget.blur();
            setOverlay(toggleMenu);
          }}
          className="cursor-pointer rounded-lg border-4 border-navy bg-gold px-3 py-3 font-pixel text-lg text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ui sm:px-5"
        >
          Menu
        </button>
      </div>
    </main>
  );
}
