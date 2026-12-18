"use client";

import { useEffect, useRef } from "react";
import type { Input } from "@/game/input";
import type { Panel } from "@/game/triggers";

export function InfoPanel({ panel, input, onClose }: { panel: Panel; input: Input; onClose: () => void }) {
  const body = useRef<HTMLDivElement>(null);

  // Focus the text, not a button at the end, so long panels open at the top and the arrow keys scroll.
  useEffect(() => body.current?.focus(), []);
  useEffect(
    () =>
      input.onButton((button) => {
        if (button === "b") onClose();
      }),
    [input, onClose],
  );

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 px-3 pb-3 pt-20 sm:px-8">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border-4 border-ui-border bg-ui text-outline"
      >
        <header className="flex items-center justify-between gap-4 bg-navy px-5 pt-3 text-white">
          <div className="pb-3">
            <h2 id="panel-title" className="font-pixel text-2xl">{panel.title}</h2>
            {panel.subtitle && <p className="font-read text-2xl leading-tight">{panel.subtitle}</p>}
          </div>
          <div className="h-24 w-[111px] shrink-0 self-end overflow-hidden" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/sprites/trainer-pixel.png" alt="" width={111} height={231} className="pixelated max-w-none" />
          </div>
        </header>
        <div ref={body} tabIndex={0} className="overflow-y-auto p-5 font-read text-2xl leading-snug focus:outline-none">
          {panel.bullets.length > 0 && (
            <ul className="mb-5 list-disc space-y-2 pl-6">
              {panel.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          )}
          {panel.tags && panel.tags.length > 0 && (
            <p className="mb-5 flex flex-wrap gap-2 text-xl">
              {panel.tags.map((tag) => <span key={tag} className="rounded bg-path px-2">{tag}</span>)}
            </p>
          )}
          <div className="flex flex-wrap gap-3 font-pixel text-xl">
            {panel.links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="rounded-lg border-4 border-navy bg-gold px-4 py-2 text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-outline"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border-4 border-ui-border px-4 py-2 hover:bg-path focus-visible:outline-4 focus-visible:outline-outline"
            >
              Close (X)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
