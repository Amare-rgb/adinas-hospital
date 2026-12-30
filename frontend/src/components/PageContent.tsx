// src/components/PageContent.tsx
"use client";

import { HeroSection } from "@/components/HeroSection";
import { PillarStrip } from "@/components/PillarStrip";
import { GeneralSec } from "@/components/generalsec";

export function PageContent() {
  return (
    <main>
      <HeroSection />
      <PillarStrip />
      <GeneralSec />
    </main>
  );
}