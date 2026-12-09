"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";

interface PlatformScreen {
  id: string;
  stepNumber: string;
  label: string;
  headline: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

const PLATFORM_SCREENS: PlatformScreen[] = [
  {
    id: "banner-1",
    stepNumber: "01",
    label: "Main Command Overview",
    headline: "Everything About Your Dispute in One Clear View",
    description:
      "See active cases, upcoming hearing dates, and recent updates the moment you log in—designed so anyone can navigate effortlessly.",
    imageSrc: "/images/banner1.png",
    imageAlt: "IIDRC Main Executive Workspace Overview",
  },
  {
    id: "banner-2",
    stepNumber: "02",
    label: "Live Resolution Insights",
    headline: "Track Progress & Timelines Without Guesswork",
    description:
      "Follow every stage from initial request to final settlement with visual progress tracking and clear resolution timelines.",
    imageSrc: "/images/banner2.png",
    imageAlt: "IIDRC ODR Resolution Funnel and Metrics Dashboard",
  },
  {
    id: "banner-3",
    stepNumber: "03",
    label: "Smart Case Directory",
    headline: "Every File, Notice & Status Organized Automatically",
    description:
      "Search across all your cases in seconds, check pending replies, and see exactly whose turn it is to take the next step.",
    imageSrc: "/images/banner3.png",
    imageAlt: "IIDRC ODR Cases Management Table",
  },
  {
    id: "banner-4",
    stepNumber: "04",
    label: "Guided Case Filing",
    headline: "Start a New Request in Minutes, Not Days",
    description:
      "A simple 5-step guided form walks you through entering basic dispute details and uploading documents—zero legal jargon required.",
    imageSrc: "/images/banner4.png",
    imageAlt: "IIDRC Guided 5-Step New ODR Request Form",
  },
  {
    id: "banner-5",
    stepNumber: "05",
    label: "Virtual Hearing Room",
    headline: "Meet Face-to-Face Without Leaving Your Desk",
    description:
      "Join secure online video sessions with private breakout rooms, live chat, and instant document sharing right inside your browser.",
    imageSrc: "/images/banner5.png",
    imageAlt: "IIDRC Live Online Mediation and Hearing Room",
  },
  {
    id: "banner-6",
    stepNumber: "06",
    label: "Digital Settlement & e-Sign",
    headline: "Review, Sign & Close Agreements Legally Online",
    description:
      "Finalize settlement terms, track scheduled payment installments, and sign digitally with full legal validity across India.",
    imageSrc: "/images/banner6.png",
    imageAlt: "IIDRC Digital Settlement Agreement and e-Signature Screen",
  },
];

const AUTO_ADVANCE_MS = 4500;

export function PlatformSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const total = PLATFORM_SCREENS.length;
  const activeScreen = PLATFORM_SCREENS[activeIndex];

  // Auto-rotate every 4.5s unless hovered or manually paused
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);

  // Compute shortest circular slot (-2, -1, 0, +1, +2, +3)
  const getRelativeOffset = (index: number) => {
    let diff = (index - activeIndex + total) % total;
    if (diff > total / 2) diff -= total;
    return diff;
  };

  return (
    <section
      id="platform"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="surface-navy relative w-full overflow-hidden bg-iidrc-navy py-20 text-iidrc-ivory lg:py-28"
    >
      {/* Subtle Centered Ambient Gold Glow Behind Right Orbital Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] top-1/2 h-[580px] w-[580px] -translate-y-1/2 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(198,163,67,0.5) 0%, rgba(11,19,43,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* =========================================================
              1. LEFT COLUMN: SYNCHRONIZED AUTOMATIC TEXT & CONTROLS
             ========================================================= */}
          <div className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
            {/* Eyebrow */}
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-[2px] w-8 bg-iidrc-gold" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                Inside The IIDRC Platform
              </span>
              <span className="h-[2px] w-8 bg-iidrc-gold lg:hidden" />
            </div>

            {/* Step Counter + Smooth Auto-Progress Bar */}
            <div className="mt-1 flex w-full max-w-sm items-center gap-3">
              <span className="tabular-nums font-serif text-sm font-bold text-iidrc-gold">
                {activeScreen.stepNumber} / 06
              </span>
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-iidrc-ivory/15">
                <motion.div
                  key={`${activeIndex}-${isPaused}`}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{
                    duration: isPaused ? 0 : AUTO_ADVANCE_MS / 1000,
                    ease: "linear",
                  }}
                  className="h-full bg-iidrc-gold"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-iidrc-gold/40 text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
              >
                {isPaused ? (
                  <Play className="h-3 w-3 fill-current" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
              </button>
            </div>

            {/* Synchronized Headline & Description */}
            <div className="mt-6 min-h-[210px] sm:min-h-[195px] lg:min-h-[235px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScreen.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="inline-block rounded-md border border-iidrc-gold/40 bg-iidrc-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-iidrc-gold">
                    {activeScreen.label}
                  </span>

                  <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-iidrc-ivory sm:text-4xl">
                    {activeScreen.headline}
                  </h2>

                  <p className="mt-4 text-base leading-relaxed text-iidrc-ivory/80">
                    {activeScreen.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Arrows + 6-Dot Quick Selector */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous platform screen"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-iidrc-gold/50 bg-iidrc-navy text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next platform screen"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-iidrc-gold/50 bg-iidrc-navy text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {PLATFORM_SCREENS.map((scr, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={scr.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View ${scr.label}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        active
                          ? "w-7 bg-iidrc-gold"
                          : "w-2 bg-iidrc-ivory/30 hover:bg-iidrc-gold/60"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Compact Impact Metrics Trio */}
            <div className="mt-9 grid w-full grid-cols-3 gap-3 border-t border-iidrc-gold/25 pt-7">
              <div>
                <div className="tabular-nums font-serif text-xl font-bold text-iidrc-gold sm:text-2xl">
                  &lt; 45 Days
                </div>
                <div className="mt-0.5 text-xs text-iidrc-ivory/75">
                  Avg. Resolution
                </div>
              </div>
              <div className="border-x border-iidrc-gold/25 px-3">
                <div className="tabular-nums font-serif text-xl font-bold text-iidrc-gold sm:text-2xl">
                  60% Less
                </div>
                <div className="mt-0.5 text-xs text-iidrc-ivory/75">
                  Lower Cost
                </div>
              </div>
              <div>
                <div className="tabular-nums font-serif text-xl font-bold text-iidrc-gold sm:text-2xl">
                  100% Online
                </div>
                <div className="mt-0.5 text-xs text-iidrc-ivory/75">
                  Zero Paperwork
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================
              2. RIGHT COLUMN: PERFECTLY ALIGNED CIRCULAR PIE STAGE
              True Geometric Circle • Upright Straight Screens (0° Tilt)
             ========================================================= */}
          <div className="relative hidden h-[560px] items-center justify-center lg:col-span-7 lg:flex">
            {/* True Geometric Concentric Circle & 3-Pie Sector Geometry */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative flex h-[520px] w-[520px] items-center justify-center"
            >
              {/* Outer True Circle Ring */}
              <div className="absolute inset-0 rounded-full border border-iidrc-gold/35" />

              {/* Middle Dashed Orbital Ring */}
              <div className="absolute inset-[56px] rounded-full border border-dashed border-iidrc-gold/30" />

              {/* Inner Core Ring */}
              <div className="absolute inset-[130px] rounded-full border border-iidrc-gold/20" />

              {/* Exact 120° Pie Sector Dividers (Splitting Circle Into 3 Equal Pie Wedges) */}
              <svg
                viewBox="0 0 520 520"
                className="absolute inset-0 h-full w-full"
                fill="none"
              >
                {/* Center Hub Dot */}
                <circle
                  cx="260"
                  cy="260"
                  r="5"
                  fill="#C6A343"
                  fillOpacity="0.6"
                />
                {/* Ray 1: 60° (Upper-Right Pie Divider) */}
                <line
                  x1="260"
                  y1="260"
                  x2="390"
                  y2="34.8"
                  stroke="#C6A343"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {/* Ray 2: 180° (Left Horizontal Pie Divider) */}
                <line
                  x1="260"
                  y1="260"
                  x2="0"
                  y2="260"
                  stroke="#C6A343"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {/* Ray 3: 300° (Lower-Right Pie Divider) */}
                <line
                  x1="260"
                  y1="260"
                  x2="390"
                  y2="485.2"
                  stroke="#C6A343"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
              </svg>

              {/* Orbital Pie Cards — Symmetrically Aligned & Completely Straight */}
              {PLATFORM_SCREENS.map((screen, index) => {
                const offset = getRelativeOffset(index);

                // Symmetric Circular Coordinates relative to Circle Center (260, 260):
                // offset === 0  -> Active Left-Center Front Slot (Crisp, Sharp, 100% Upright)
                // offset === -1 -> Top-Right Pie Wedge (Symmetrical Y = -165, Blurred)
                // offset === +1 -> Bottom-Right Pie Wedge (Symmetrical Y = +165, Blurred)
                // Others        -> Parked cleanly behind at center-right
                let x = 110;
                let y = 0;
                let scale = 0.45;
                let opacity = 0;
                let zIndex = 1;
                let blurClass = "blur-[6px]";

                if (offset === 0) {
                  x = -72;
                  y = 0;
                  scale = 1;
                  opacity = 1;
                  zIndex = 30;
                  blurClass = "blur-0";
                } else if (offset === -1) {
                  x = 135;
                  y = -165;
                  scale = 0.62;
                  opacity = 0.55;
                  zIndex = 20;
                  blurClass = "blur-[3.5px] hover:blur-[1px] hover:opacity-85";
                } else if (offset === 1) {
                  x = 135;
                  y = 165;
                  scale = 0.62;
                  opacity = 0.55;
                  zIndex = 20;
                  blurClass = "blur-[3.5px] hover:blur-[1px] hover:opacity-85";
                } else {
                  x = 155;
                  y = 0;
                  scale = 0.42;
                  opacity = 0;
                  zIndex = 5;
                  blurClass = "blur-[8px]";
                }

                const isFront = offset === 0;

                return (
                  <motion.button
                    key={screen.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Focus on ${screen.label}`}
                    animate={{
                      x,
                      y,
                      scale,
                      opacity,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 28,
                      mass: 0.85,
                    }}
                    style={{ zIndex }}
                    className={`pointer-events-auto absolute w-[460px] overflow-hidden rounded-xl border text-left transition-[filter] duration-500 focus:outline-none ${blurClass} ${
                      isFront
                        ? "border-iidrc-gold bg-iidrc-navy shadow-[0_28px_65px_-12px_rgba(0,0,0,0.7)] ring-1 ring-iidrc-gold/45"
                        : "cursor-pointer border-iidrc-gold/40 bg-iidrc-navy/95 shadow-xl"
                    }`}
                  >
                    {/* Top macOS Window Header */}
                    <div className="flex items-center justify-between border-b border-iidrc-gold/25 bg-iidrc-navy px-4 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <span className="text-[11px] font-semibold tracking-wide text-iidrc-ivory/90">
                        {screen.label}
                      </span>
                      <span className="tabular-nums text-[10px] font-bold text-iidrc-gold">
                        {screen.stepNumber}
                      </span>
                    </div>

                    {/* Upright, Perfectly Proportioned Screen Image */}
                    <div className="relative aspect-[16/10] w-full bg-iidrc-ivory">
                      <Image
                        src={screen.imageSrc}
                        alt={screen.imageAlt}
                        fill
                        sizes="460px"
                        priority={index < 3}
                        className="object-cover object-top"
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* =========================================================
              3. MOBILE & TABLET ALIGNED COVERFLOW STAGE (BELOW LG)
             ========================================================= */}
          <div className="relative w-full lg:hidden">
            {/* Horizontal 6-Tab Pill Scroller */}
            <div className="mb-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {PLATFORM_SCREENS.map((scr, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? "border-iidrc-gold bg-iidrc-gold text-iidrc-navy"
                        : "border-iidrc-gold/30 bg-iidrc-ivory/5 text-iidrc-ivory/80"
                    }`}
                  >
                    {scr.stepNumber}. {scr.label}
                  </button>
                );
              })}
            </div>

            {/* Symmetrical Coverflow Card Stage */}
            <div className="relative flex items-center justify-center py-2">
              {/* Blurred Left Peek Card */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous screen"
                className="pointer-events-auto absolute left-0 z-10 w-[52%] scale-90 overflow-hidden rounded-xl border border-iidrc-gold/35 opacity-45 blur-[3px] transition-all"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={
                      PLATFORM_SCREENS[(activeIndex - 1 + total) % total]
                        .imageSrc
                    }
                    alt="Previous screen preview"
                    fill
                    sizes="50vw"
                    className="object-cover object-top"
                  />
                </div>
              </button>

              {/* Sharp Center Active Screen */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScreen.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 w-[84%] overflow-hidden rounded-xl border-2 border-iidrc-gold bg-iidrc-navy shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:w-[76%]"
                >
                  <div className="flex items-center justify-between border-b border-iidrc-gold/25 px-3.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#FF5F56]" />
                      <span className="h-2 w-2 rounded-full bg-[#FFBD2E]" />
                      <span className="h-2 w-2 rounded-full bg-[#27C93F]" />
                    </div>
                    <span className="truncate text-[11px] font-semibold text-iidrc-ivory/90">
                      {activeScreen.label}
                    </span>
                    <span className="tabular-nums text-[10px] font-bold text-iidrc-gold">
                      {activeScreen.stepNumber}/06
                    </span>
                  </div>

                  <div className="relative aspect-[16/10] w-full bg-iidrc-ivory">
                    <Image
                      src={activeScreen.imageSrc}
                      alt={activeScreen.imageAlt}
                      fill
                      sizes="85vw"
                      className="object-cover object-top"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Blurred Right Peek Card */}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next screen"
                className="pointer-events-auto absolute right-0 z-10 w-[52%] scale-90 overflow-hidden rounded-xl border border-iidrc-gold/35 opacity-45 blur-[3px] transition-all"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={PLATFORM_SCREENS[(activeIndex + 1) % total].imageSrc}
                    alt="Next screen preview"
                    fill
                    sizes="50vw"
                    className="object-cover object-top"
                  />
                </div>
              </button>
            </div>

            {/* Mobile Bottom CTA */}
            <div className="mt-8 flex justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-6 py-3.5 text-sm font-bold text-iidrc-navy shadow-lg"
              >
                <span>Experience the Portal</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}