"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ShieldCheck,
  Scale,
  Clock,
  Lock,
  FileCheck2,
  Globe,
} from "lucide-react";

interface PathItem {
  id: string;
  label: string;
  tagline: string;
  urlSlug: string;
  imageSrc: string;
  imageAlt: string;
}

const DISPUTE_PATHS: PathItem[] = [
  {
    id: "arbitration",
    label: "Arbitration",
    tagline: "A fair, formal, and legally binding decision without court delays.",
    urlSlug: "odr.iidrc.com/arbitration-panel",
    imageSrc: "/images/panel1.png",
    imageAlt: "IIDRC Online Arbitration Workspace Dashboard",
  },
  {
    id: "mediation",
    label: "Mediation",
    tagline: "Guided, private conversations to reach a peaceful mutual agreement.",
    urlSlug: "odr.iidrc.com/mediation-panel",
    imageSrc: "/images/panel2.png",
    imageAlt: "IIDRC Online Mediation Workspace Dashboard",
  },
  {
    id: "negotiation",
    label: "Negotiation",
    tagline: "Direct, structured offer-and-counteroffer settlement on your terms.",
    urlSlug: "odr.iidrc.com/negotiation-panel",
    imageSrc: "/images/panel4.png",
    imageAlt: "IIDRC Online Negotiation Workspace Dashboard",
  },
  {
    id: "conciliation",
    label: "Conciliation",
    tagline: "Expert-assisted settlement designed to preserve business relationships.",
    urlSlug: "odr.iidrc.com/conciliation-panel",
    imageSrc: "/images/panel3.png",
    imageAlt: "IIDRC Online Conciliation Workspace Dashboard",
  },
];

const GUARANTEE_ITEMS = [
  { icon: ShieldCheck, text: "100% Private & Confidential" },
  { icon: Scale, text: "Legally Valid Across India" },
  { icon: Clock, text: "Resolved in Weeks, Not Years" },
  { icon: Lock, text: "End-to-End Encrypted Hearings" },
  { icon: FileCheck2, text: "Court-Enforceable Settlements & Awards" },
  { icon: Globe, text: "Attend From Anywhere Online" },
];

export function SolutionsSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);

  const activePath = DISPUTE_PATHS[activeIndex];

  const handleSelectPath = (newIndex: number) => {
    if (newIndex === activeIndex) return;
    setDirection(newIndex > activeIndex ? 1 : -1);
    setActiveIndex(newIndex);
  };

  return (
    <section
      id="solutions"
      className="relative w-full overflow-hidden bg-iidrc-ivory pt-20 lg:pt-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        {/* =========================================================
            1. MINIMAL, CRISP CENTERED HEADER
           ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-[2px] w-7 bg-iidrc-gold" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-navy">
              Four Paths to Resolution
            </span>
            <span className="h-[2px] w-7 bg-iidrc-gold" />
          </div>

          <h2 className="font-serif text-3xl font-bold leading-tight text-iidrc-navy sm:text-4xl lg:text-[2.65rem]">
            Choose How You Want to Settle
          </h2>
        </motion.div>

        {/* =========================================================
            2. CENTERED MINI-NAVBAR OF PATHS (DESKTOP HOVER + MOBILE TAP)
           ========================================================= */}
        <div className="mt-9 flex justify-center">
          <div
            role="tablist"
            aria-label="Dispute Resolution Paths"
            className="grid w-full max-w-2xl grid-cols-2 gap-1.5 rounded-xl border border-iidrc-gold/45 bg-iidrc-ivory/90 p-1.5 shadow-[0_12px_32px_-10px_rgba(11,19,43,0.12)] backdrop-blur-md sm:flex sm:w-auto sm:items-center sm:gap-1"
          >
            {DISPUTE_PATHS.map((path, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={path.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onMouseEnter={() => handleSelectPath(index)}
                  onClick={() => handleSelectPath(index)}
                  className={`relative rounded-lg px-4 py-2.5 text-center text-xs font-bold tracking-wide transition-colors duration-300 sm:px-6 sm:py-3 sm:text-sm ${
                    isActive
                      ? "text-iidrc-ivory"
                      : "text-iidrc-navy/80 hover:text-iidrc-navy"
                  }`}
                >
                  {/* Smooth Sliding Imperial Midnight Navy Pill */}
                  {isActive && (
                    <motion.span
                      layoutId="solutions-mini-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg bg-iidrc-navy shadow-[0_6px_16px_rgba(11,19,43,0.28)]"
                    >
                      <span className="absolute inset-x-3 top-0 h-[2px] bg-iidrc-gold" />
                    </motion.span>
                  )}

                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                        isActive
                          ? "scale-100 bg-iidrc-gold"
                          : "scale-0 bg-iidrc-gold"
                      }`}
                    />
                    <span>{path.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic One-Line Human Subtitle + Quick Action Link */}
        <div className="mt-5 flex min-h-[28px] flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
          <AnimatePresence mode="wait">
            <motion.p
              key={activePath.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="text-sm font-medium text-iidrc-navy/80 sm:text-base"
            >
              {activePath.tagline}
            </motion.p>
          </AnimatePresence>

          <Link
            href={`/contact?path=${activePath.id}`}
            className="group inline-flex items-center gap-1 text-sm font-bold text-iidrc-navy underline decoration-iidrc-gold decoration-2 underline-offset-4 transition-colors hover:text-iidrc-gold"
          >
            <span>Start {activePath.label}</span>
            <ArrowUpRight className="h-4 w-4 text-iidrc-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* =========================================================
            3. CENTERED MAC BROWSER STAGE WITH SMOOTH IMAGE TRANSITIONS
           ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-8 max-w-5xl"
        >
          {/* Mac Browser Outer Window Frame */}
          <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-navy shadow-[0_30px_70px_-15px_rgba(11,19,43,0.38)]">
            {/* Top Specular Gold Hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-iidrc-gold to-transparent" />

            {/* macOS Top Window Bar (Red, Yellow, Green Corner Buttons) */}
            <div className="flex items-center justify-between border-b border-iidrc-gold/25 bg-iidrc-navy px-4 py-3 sm:px-5">
              {/* Corner Traffic Light Dots */}
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full bg-[#FF5F56] shadow-inner"
                />
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full bg-[#FFBD2E] shadow-inner"
                />
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full bg-[#27C93F] shadow-inner"
                />
              </div>

              {/* Animated Address Pill */}
              <div className="mx-3 flex max-w-xs flex-1 items-center justify-center overflow-hidden rounded-md border border-iidrc-gold/25 bg-iidrc-ivory/10 px-3 py-1 sm:max-w-md">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activePath.urlSlug}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="truncate text-[11px] font-medium tracking-wide text-iidrc-ivory/90 sm:text-xs"
                  >
                    {activePath.urlSlug}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* Right Active Path Indicator */}
              <span className="hidden text-[11px] font-bold uppercase tracking-widest text-iidrc-gold sm:inline-block">
                {activePath.label}
              </span>
            </div>

            {/* Viewport Screen with Smooth Directional Cross-Fade & Scale */}
            <div className="relative aspect-[16/9.4] w-full overflow-hidden bg-iidrc-ivory">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activePath.id}
                  custom={direction}
                  initial={{
                    opacity: 0,
                    x: direction > 0 ? 28 : -28,
                    scale: 0.985,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    x: direction > 0 ? -28 : 28,
                    scale: 0.985,
                  }}
                  transition={{
                    duration: 0.38,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activePath.imageSrc}
                    alt={activePath.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    priority
                    className="object-cover object-top"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* =========================================================
          4. END-TO-END INFINITE GUARANTEE TICKER STRIP
         ========================================================= */}
      <div className="mt-20 border-y border-iidrc-gold/50 bg-iidrc-navy py-4 text-iidrc-ivory lg:mt-24">
        <div className="group relative flex w-full overflow-hidden select-none">
          {/* Two identical tracks moving seamlessly end-to-end */}
          {[0, 1].map((trackIndex) => (
            <motion.div
              key={trackIndex}
              aria-hidden={trackIndex === 1}
              animate={{ x: ["0%", "-100%"] }}
              transition={{
                repeat: Infinity,
                ease: "linear",
                duration: 32,
              }}
              className="flex shrink-0 items-center gap-10 pr-10 group-hover:[animation-play-state:paused]"
            >
              {GUARANTEE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`${trackIndex}-${idx}`}
                    className="flex items-center gap-3 whitespace-nowrap"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-iidrc-gold" />
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-iidrc-ivory sm:text-sm">
                      {item.text}
                    </span>
                    <span className="ml-7 h-1.5 w-1.5 rounded-full bg-iidrc-gold/70" />
                  </div>
                );
              })}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}