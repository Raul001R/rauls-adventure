"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { TitleScreen } from "./TitleScreen";

const GameScreen = dynamic(() => import("./GameScreen"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-black" />,
});

export function Game() {
  const [started, setStarted] = useState(false);
  const start = useCallback(() => setStarted(true), []);
  return started ? <GameScreen /> : <TitleScreen onStart={start} />;
}
