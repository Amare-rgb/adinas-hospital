"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageProvider";
import { Button } from "@/components/ui/button";

// Video files must be in the /public folder
const HERO_VIDEOS = ["/adinas.mp4", "/vedio2.mp4"];

export function HeroSection() {
  const { t } = useLanguage();
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // Use the fallback if a translation is missing (t may return the key itself)
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return value && value !== key ? value : fallback;
  };

  // Play the next video when the current one ends
  const handleVideoEnded = () => {
    setCurrentVideoIndex((index) => (index + 1) % HERO_VIDEOS.length);
  };

  return (
    <section
      className="relative isolate min-h-[640px] w-full overflow-hidden bg-sky-50 lg:min-h-screen"
      aria-labelledby="hero-title"
    >
      {/* Background video */}
      <video
        key={currentVideoIndex}
        src={HERO_VIDEOS[currentVideoIndex]}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center] brightness-105 contrast-105 saturate-110 lg:object-center"
        autoPlay
        muted
        playsInline
        onEnded={handleVideoEnded}
        aria-hidden="true"
      />

      {/* Very light fade behind the text only, so the video stays clear */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.7)_0%,rgba(255,255,255,0.15)_75%)]" />

      {/* Subtle dark overlay: slightly deeper video, still clear */}
      <div className="absolute inset-0 -z-10 bg-slate-950/10" />

      {/* Content */}
      <div className="mx-auto flex min-h-[640px] max-w-7xl items-start justify-center px-5 pb-32 pt-24 sm:px-8 lg:min-h-screen">
        <div className="max-w-4xl text-center [text-shadow:0_0_12px_rgba(255,255,255,0.95)]">
          <h1
            id="hero-title"
            className="text-4xl font-black leading-[1.08] tracking-tight text-[#06215c] sm:text-6xl xl:text-7xl"
          >
            <span className="block">{tr("hospital.name.adinas", "Adinas")}</span>
            <span className="block">{tr("hospital.name.general", "General Hospital")}</span>
          </h1>

          <p className="mt-4 text-2xl font-extrabold leading-tight sm:text-4xl">
            <span className="block text-[#06215c]">
              {tr("hero.headline_line1", "Compassionate Care.")}
            </span>
            <span className="block text-[#0e8ca8]">
              {tr("hero.headline_line2", "Better Every Day.")}
            </span>
          </p>

          <p className="mx-auto mt-4 max-w-xl text-base font-semibold leading-relaxed text-slate-800 sm:text-lg">
            {tr(
              "hero.subtitle",
              "Advanced technology. Expert doctors. Personalized care. Here for you and your family, every step of the way."
            )}
          </p>

          <div className="mt-7 flex flex-col gap-4 [text-shadow:none] sm:flex-row sm:flex-wrap sm:justify-center">
            <Button
              asChild
              className="h-14 rounded-full bg-[#06479c] px-8 text-base font-bold text-white shadow-lg shadow-blue-900/25 hover:bg-[#06367a]"
            >
              <Link href="/appointments/hospital">
                {tr("hero.book_appointment", "Book an Appointment")}
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="h-14 rounded-full border-2 border-[#06479c] bg-white/90 px-8 text-base font-bold text-[#06479c] hover:bg-blue-50 hover:text-[#06367a]"
            >
              <Link href="/services">
                {tr("hero.explore_services", "Explore Our Services")}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Layered waves at the bottom */}
      <svg
        className="pointer-events-none absolute -bottom-px left-0 h-20 w-full sm:h-32 lg:h-40"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="#22a7df" d="M0 10C220 90 470 140 760 140S1250 80 1440 0V160H0Z" />
        <path fill="#0750a4" d="M0 45C240 125 500 160 780 152S1260 90 1440 35V160H0Z" />
        <path fill="#0e8ca8" d="M0 100C160 135 330 155 520 160H0Z" />
        <path fill="#f6faff" d="M0 130C190 110 380 160 720 155S1220 110 1440 62V160H0Z" />
      </svg>
    </section>
  );
}