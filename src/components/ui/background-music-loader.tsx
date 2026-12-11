"use client";

import dynamic from "next/dynamic";

const BackgroundMusic = dynamic(
  () => import("@/components/ui/background-music").then((module) => module.BackgroundMusic),
  { ssr: false }
);

export function BackgroundMusicLoader() {
  return <BackgroundMusic />;
}
