"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import type { Input } from "@/game/input";
import { turnSlide, type Section } from "@/game/sections";

const SWIPE_PX = 50;

function Arrow({ label, className, onClick }: { label: "Previous" | "Next"; className: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`${className} flex size-14 cursor-pointer items-center justify-center self-center rounded-lg border-4 border-navy bg-gold text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-ui`}
    >
      {/* Drawn as blocks so it matches the pixel art. */}
      <svg viewBox="0 0 8 8" className="size-8" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        {label === "Previous" ? (
          <path d="M5 0h1v8H5V7H4V6H3V5H2V3h1V2h1V1h1z" />
        ) : (
          <path d="M3 0H2v8h1V7h1V6h1V5h1V3H5V2H4V1H3z" />
        )}
      </svg>
    </button>
  );
}

type Props = { section: Section; input: Input; onClose: () => void };

export function SectionPanel({ section, input, onClose }: Props) {
  const { label, slides } = section;
  const [index, setIndex] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  const many = slides.length > 1;

  const turn = useCallback(
    (step: number) => setIndex((current) => turnSlide(current, step, slides.length)),
    [slides.length],
  );

  // Focus the text, not a button, so each slide starts at the top and up/down scroll it.
  useEffect(() => {
    body.current?.scrollTo(0, 0);
    body.current?.focus();
  }, [index]);

  useEffect(
    () =>
      input.onButton((button) => {
        if (button === "b") onClose();
      }),
    [input, onClose],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") turn(-1);
      else if (event.key === "ArrowRight") turn(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [turn]);

  const onTouchStart = (event: TouchEvent) => {
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 px-3 pb-3 pt-20 short:pb-1 short:pt-16"
    >
      {/* Arrows sit on each side of the panel, or under it on narrow screens. */}
      <div className="grid max-h-full w-full max-w-4xl grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[minmax(0,1fr)_auto] gap-3 sm:gap-4 short:gap-y-1">
        <section
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="col-span-3 flex h-[40rem] max-h-full flex-col overflow-hidden rounded-xl border-4 border-ui-border bg-ui text-outline sm:col-span-1 sm:col-start-2"
        >
          <header className="flex items-center justify-between gap-4 bg-navy px-5 pt-3 text-white short:pt-2">
            <div className="pb-3 short:pb-1">
              <p className="font-title text-[10px] text-gold">{label.toUpperCase()}</p>
              <h2 className="mt-1 font-pixel text-2xl leading-tight short:text-xl">{slide.title}</h2>
              {slide.subtitle && <p className="font-read text-2xl leading-tight short:text-xl">{slide.subtitle}</p>}
            </div>
            <div className="hidden h-24 w-[111px] shrink-0 self-end overflow-hidden sm:block short:hidden" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sprites/trainer-pixel.png" alt="" width={111} height={231} className="pixelated max-w-none" />
            </div>
          </header>

          <div
            ref={body}
            tabIndex={0}
            className="flex-1 space-y-4 overflow-y-auto wrap-anywhere p-5 font-read text-2xl leading-snug focus:outline-none short:px-5 short:py-2 short:text-xl"
          >
            {slide.text && <p>{slide.text}</p>}
            {slide.bullets && slide.bullets.length > 0 && (
              <ul className="list-disc space-y-2 pl-6">
                {slide.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
              </ul>
            )}
            {slide.tags && slide.tags.length > 0 && (
              <p className="flex flex-wrap gap-2 text-xl">
                {slide.tags.map((tag) => <span key={tag} className="rounded bg-path px-2">{tag}</span>)}
              </p>
            )}
          </div>

          <footer className="flex flex-wrap gap-2 border-t-4 border-ui-border p-3 font-pixel text-lg short:p-1">
            {slide.links?.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="rounded-lg border-4 border-navy bg-gold px-3 py-1 text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-outline"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="ml-auto cursor-pointer rounded-lg border-4 border-ui-border px-3 py-1 hover:bg-path focus-visible:outline-4 focus-visible:outline-outline"
            >
              Close
            </button>
          </footer>
        </section>

        {many && (
          <>
            <Arrow
              label="Previous"
              className="col-start-1 row-start-2 sm:row-start-1"
              onClick={() => turn(-1)}
            />
            <p
              aria-live="polite"
              className="col-start-2 row-start-2 self-center text-center font-read text-3xl text-white"
            >
              <span className="sr-only">{slide.title}, </span>
              {index + 1} / {slides.length}
            </p>
            <Arrow label="Next" className="col-start-3 row-start-2 sm:row-start-1" onClick={() => turn(1)} />
          </>
        )}
      </div>
    </div>
  );
}
