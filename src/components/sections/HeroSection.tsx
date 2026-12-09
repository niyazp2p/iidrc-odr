"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export function HeroSection() {
  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const nextSection = document.getElementById("solutions");
    if (nextSection) {
      e.preventDefault();
      nextSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-iidrc-ivory pt-28 pb-16 lg:pt-32 lg:pb-20"
    >
      {/* =========================================================
          1. FULL-VIEW SUPREME COURT CANVAS (NO GRIDLINES)
         ========================================================= */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/main.png"
          alt="Supreme Court of India architectural view"
          fill
          loading="eager"
          priority
          quality={95}
          className="object-cover object-center scale-[1.01]"
        />

        {/* Desktop Scrim: Left Warm Parchment Ivory wash for razor-sharp dark text */}
        <div
          className="hidden absolute inset-0 lg:block"
          style={{
            background:
              "linear-gradient(102deg, rgba(244, 241, 234, 0.94) 0%, rgba(244, 241, 234, 0.86) 44%, rgba(244, 241, 234, 0.42) 72%, rgba(11, 19, 43, 0.28) 100%)",
          }}
        />

        {/* Mobile Scrim: Balanced full-view Warm Parchment Ivory veil */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(244, 241, 234, 0.94) 0%, rgba(244, 241, 234, 0.85) 60%, rgba(244, 241, 234, 0.72) 100%)",
          }}
        />

        {/* Bottom Ivory Feather Blend */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 lg:h-36"
          style={{
            background:
              "linear-gradient(to top, #F4F1EA 8%, rgba(244, 241, 234, 0) 100%)",
          }}
        />
      </div>

      {/* =========================================================
          2. MAIN HERO CONTAINER
         ========================================================= */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* -------------------------------------------------------
              LEFT COLUMN (DESKTOP) / FULL CENTERED VIEW (MOBILE)
             ------------------------------------------------------- */}
          <div className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
            {/* Simple Gold Hairline Accent + Human Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 flex items-center gap-3"
            >
              <span className="h-[2px] w-8 bg-iidrc-gold" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-navy">
                Trusted Online Dispute Resolution
              </span>
              <span className="h-[2px] w-8 bg-iidrc-gold lg:hidden" />
            </motion.div>

            {/* Primary Serif Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="font-serif text-4xl font-bold leading-[1.15] text-iidrc-navy sm:text-5xl xl:text-[3.35rem]"
            >
              Settle Disputes Fairly,{" "}
              <span className="relative inline-block whitespace-nowrap">
                Without Stepping
                <span className="absolute inset-x-0 bottom-1 -z-10 h-2.5 bg-iidrc-gold/35 sm:bottom-2" />
              </span>{" "}
              Into Court.
            </motion.h1>

            {/* Clear, Warm, Human-Friendly Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 max-w-xl text-base leading-relaxed text-iidrc-navy/85 sm:text-lg"
            >
              Whether you are a business owner, partner, or individual, IIDRC
              gives you a calm, private, and legally valid way to resolve
              disagreements from wherever you are—saving years of waiting and
              stress.
            </motion.p>

            {/* Bottom Dual Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-9 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row lg:justify-start"
            >
              {/* Button 1: Explore */}
              <Link
                href="#solutions"
                onClick={handleExploreClick}
                className="group relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-lg bg-iidrc-gold px-7 py-4 text-sm font-bold tracking-wide text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(198,163,67,0.85)] sm:w-auto"
              >
                <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
                  Explore How It Works
                </span>
                <ArrowDown className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-y-0.5 group-hover:text-iidrc-gold" />
              </Link>

              {/* Button 2: Straight to Contact Page */}
              <Link
                href="/contact"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-iidrc-navy bg-iidrc-ivory/80 px-7 py-3.5 text-sm font-bold tracking-wide text-iidrc-navy backdrop-blur-md transition-all duration-300 hover:bg-iidrc-navy hover:text-iidrc-ivory sm:w-auto"
              >
                <span>Talk to Our Team</span>
                <ArrowUpRight className="h-4 w-4 text-iidrc-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </div>

          {/* -------------------------------------------------------
              RIGHT COLUMN: IIDRC LIVE DASHBOARD SHOWCASE (VIDEO BANNER)
             ------------------------------------------------------- */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.75,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-4 w-full lg:col-span-7 lg:mt-0 lg:block"
          >
            {/* Outer Imperial Midnight Navy & Ochre Gold Architectural Frame */}
            <div className="relative overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-navy p-2 shadow-[0_24px_50px_-12px_rgba(11,19,43,0.35)] sm:p-2.5 sm:shadow-[0_32px_70px_-15px_rgba(11,19,43,0.45)]">
              {/* Top Specular Gold Accent Line */}
              <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-iidrc-gold to-transparent" />

              {/* Browser Window Header Bar */}
              <div className="flex items-center justify-between rounded-t-xl border-b border-iidrc-gold/20 bg-iidrc-navy px-3 py-2 sm:px-4 sm:py-2.5">
                
                {/* Left: Glowing Mac OS Action Dots */}
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56] shadow-[0_0_6px_rgba(255,95,86,0.7)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E] shadow-[0_0_6px_rgba(255,189,46,0.7)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F] shadow-[0_0_6px_rgba(39,201,63,0.7)]" />
                </div>

                {/* Center: Human-Friendly Portal Bar Pill */}
                <div className="mx-2 max-w-[150px] truncate rounded-md border border-iidrc-gold/25 bg-iidrc-ivory/10 px-3 py-1 text-[10px] font-medium tracking-wide text-iidrc-ivory/90 sm:max-w-none sm:px-4 sm:text-[11px]">
                  odr.iidrc.com — Your Case Workspace
                </div>

                {/* Right: Pulsing Live View Indicator */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#27C93F] opacity-75"></span>
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#27C93F] shadow-[0_0_8px_rgba(39,201,63,0.9)]"></span>
                  </span>
                  <span className="hidden text-[11px] font-bold uppercase tracking-wider text-[#27C93F] sm:block">
                    Live View
                  </span>
                </div>
              </div>

              {/* Actual IIDRC Dashboard Visual (Video) */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-b-xl bg-iidrc-navy sm:aspect-auto">
                <video
                  src="/vidbanner.mp4"
                  poster="/images/banner1.png"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover sm:h-auto"
                />

                {/* Subtle Inner Rim Shadow for Depth */}
                <div className="pointer-events-none absolute inset-0 rounded-b-xl ring-1 ring-inset ring-iidrc-navy/15" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}