"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  FileText,
  Send,
  UserCheck,
  Video,
  CheckCircle2,
  ChevronDown,
  User,
  Building2,
} from "lucide-react";

interface ProcessStep {
  number: string;
  shortTitle: string;
  fullTitle: string;
  summary: string;
  yourPart: string;
  iidrcPart: string;
  durationBadge: string;
  icon: React.ElementType;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    shortTitle: "Share Your Dispute",
    fullTitle: "Tell Us What Happened in Plain Words",
    summary:
      "Start by filling out a short, guided online form explaining the disagreement and uploading your basic agreement, invoice, or supporting chat/email proof.",
    yourPart: "Complete a simple 5-minute online request and upload basic documents.",
    iidrcPart: "We review your submission, organize your digital case file, and assign a case ID.",
    durationBadge: "Takes ~5 Minutes",
    icon: FileText,
  },
  {
    number: "02",
    shortTitle: "We Notify the Other Side",
    fullTitle: "Official, Calm Outreach to the Other Party",
    summary:
      "You don't have to chase or argue with the other side. IIDRC sends an official, neutral invitation via email, SMS, and WhatsApp explaining how to join the resolution.",
    yourPart: "Provide the other party's basic contact details when filing.",
    iidrcPart: "We deliver verified digital notices and handle all follow-up reminders.",
    durationBadge: "Within 24 Hours",
    icon: Send,
  },
  {
    number: "03",
    shortTitle: "Meet Your Neutral Expert",
    fullTitle: "An Unbiased Mediator or Arbitrator Is Assigned",
    summary:
      "Once both sides are connected, IIDRC assigns an experienced, completely independent neutral expert suited to your specific type of dispute—with zero bias.",
    yourPart: "Confirm availability and review your assigned neutral's profile.",
    iidrcPart: "We match your case with a certified, conflict-free specialist from our panel.",
    durationBadge: "Days 2 – 4",
    icon: UserCheck,
  },
  {
    number: "04",
    shortTitle: "Join Your Online Session",
    fullTitle: "Discuss & Present From Home or Office",
    summary:
      "No crowded courtrooms or travel expenses. Both sides join secure online sessions to share their side of the story, exchange documents, and work toward a fair outcome.",
    yourPart: "Join the scheduled video room from your laptop or smartphone.",
    iidrcPart: "We host the encrypted hearing room, record minutes, and keep talks on track.",
    durationBadge: "Flexible Scheduling",
    icon: Video,
  },
  {
    number: "05",
    shortTitle: "Sign & Close With Confidence",
    fullTitle: "Receive Your Legally Binding Resolution",
    summary:
      "Once an agreement is reached—or a final decision is passed—both parties sign digitally. Your settlement or award is legally valid and enforceable across India.",
    yourPart: "Review and e-sign the final document securely online.",
    iidrcPart: "We issue the stamped, legally valid settlement agreement or arbitral award.",
    durationBadge: "Case Closed",
    icon: CheckCircle2,
  },
];

export function ProcessSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number | null>(0);

  const activeStep = PROCESS_STEPS[activeIndex];
  const progressPercentage = (activeIndex / (PROCESS_STEPS.length - 1)) * 100;

  return (
    <section
      id="process"
      className="relative w-full bg-iidrc-ivory py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
        {/* =========================================================
            1. MINIMAL CENTERED SECTION HEADER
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
              Simple, Transparent Steps
            </span>
            <span className="h-[2px] w-7 bg-iidrc-gold" />
          </div>

          <h2 className="font-serif text-3xl font-bold leading-tight text-iidrc-navy sm:text-4xl lg:text-[2.65rem]">
            From Filing to Resolution in Five Clear Steps
          </h2>

          <p className="mt-4 text-base leading-relaxed text-iidrc-navy/80 sm:text-lg">
            No confusing court dates or stacks of paperwork—just a guided,
            step-by-step path from start to finish.
          </p>
        </motion.div>

        {/* =========================================================
            2. DESKTOP INTERACTIVE 5-STEP PROGRESS RAIL + SPOTLIGHT
           ========================================================= */}
        <div className="mt-16 hidden lg:block">
          {/* Horizontal Timeline Track */}
          <div className="relative mx-auto max-w-5xl px-8">
            {/* Base Background Line */}
            <div
              aria-hidden="true"
              className="absolute left-16 right-16 top-7 h-[2px] bg-iidrc-navy/15"
            />

            {/* Animated Ochre Gold Active Progress Line */}
            <div
              aria-hidden="true"
              className="absolute left-16 right-16 top-7 h-[2px] overflow-hidden"
            >
              <motion.div
                className="h-full bg-iidrc-gold"
                initial={{ width: "0%" }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* 5 Interactive Step Nodes */}
            <div className="relative z-10 grid grid-cols-5 gap-4">
              {PROCESS_STEPS.map((step, index) => {
                const isActive = index === activeIndex;
                const isCompleted = index < activeIndex;
                const StepIcon = step.icon;

                return (
                  <button
                    key={step.number}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                    className="group flex flex-col items-center text-center focus:outline-none"
                  >
                    {/* Node Circle */}
                    <div
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                        isActive
                          ? "scale-110 border-iidrc-gold bg-iidrc-navy text-iidrc-gold shadow-[0_10px_24px_-4px_rgba(11,19,43,0.4)]"
                          : isCompleted
                          ? "border-iidrc-gold bg-iidrc-gold text-iidrc-navy"
                          : "border-iidrc-navy/25 bg-iidrc-ivory text-iidrc-navy group-hover:border-iidrc-gold"
                      }`}
                    >
                      <StepIcon className="h-5 w-5" />
                      <span
                        className={`tabular-nums absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-iidrc-gold text-iidrc-navy"
                            : "bg-iidrc-navy text-iidrc-ivory"
                        }`}
                      >
                        {step.number}
                      </span>
                    </div>

                    {/* Step Title Below Node */}
                    <span
                      className={`mt-4 text-sm font-bold transition-colors duration-300 ${
                        isActive
                          ? "text-iidrc-navy"
                          : "text-iidrc-navy/65 group-hover:text-iidrc-navy"
                      }`}
                    >
                      {step.shortTitle}
                    </span>

                    {/* Subtle Active Gold Dot */}
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 rounded-full bg-iidrc-gold transition-transform duration-300 ${
                        isActive ? "scale-100" : "scale-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Step Spotlight Card (Directly Below Timeline) */}
          <div className="mx-auto mt-10 max-w-5xl">
            <div className="relative overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-navy p-8 text-iidrc-ivory shadow-[0_24px_60px_-15px_rgba(11,19,43,0.38)] xl:p-10">
              {/* Top Specular Ochre Gold Line */}
              <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-iidrc-gold to-transparent" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.number}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-12 items-center gap-8"
                >
                  {/* Left Side: Human Story & Step Overview (7 Cols) */}
                  <div className="col-span-7 pr-4">
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums rounded-md border border-iidrc-gold/45 bg-iidrc-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                        Step {activeStep.number} of 05
                      </span>
                      <span className="text-xs font-semibold text-iidrc-ivory/75">
                        • {activeStep.durationBadge}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl font-bold leading-snug text-iidrc-ivory xl:text-[1.75rem]">
                      {activeStep.fullTitle}
                    </h3>

                    <p className="mt-3 text-base leading-relaxed text-iidrc-ivory/85">
                      {activeStep.summary}
                    </p>
                  </div>

                  {/* Right Side: Your Part vs. IIDRC's Part Comparison Pills (5 Cols) */}
                  <div className="col-span-5 flex flex-col gap-3.5 border-l border-iidrc-gold/25 pl-8">
                    {/* Pill 1: Your Part */}
                    <div className="rounded-xl border border-iidrc-gold/30 bg-iidrc-ivory/[0.06] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-iidrc-gold">
                        <User className="h-3.5 w-3.5" />
                        <span>Your Part</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-iidrc-ivory/90">
                        {activeStep.yourPart}
                      </p>
                    </div>

                    {/* Pill 2: IIDRC's Part */}
                    <div className="rounded-xl border border-iidrc-gold/45 bg-iidrc-gold/10 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-iidrc-gold">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>IIDRC’s Part</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-iidrc-ivory">
                        {activeStep.iidrcPart}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* =========================================================
            3. MOBILE & TABLET VERTICAL GOLD-RAIL STORY TRACK
           ========================================================= */}
        <div className="relative mt-12 lg:hidden">
          {/* Continuous Vertical Ochre Gold Rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-5 top-6 w-[2px] bg-iidrc-gold/45"
          />

          <div className="flex flex-col gap-4">
            {PROCESS_STEPS.map((step, index) => {
              const isOpen = mobileOpenIndex === index;
              const StepIcon = step.icon;

              return (
                <div key={step.number} className="relative pl-14">
                  {/* Left Circular Step Badge on Rail */}
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenIndex((prev) =>
                        prev === index ? null : index
                      )
                    }
                    aria-label={`Step ${step.number}: ${step.shortTitle}`}
                    className={`tabular-nums absolute left-0 top-3.5 flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-300 ${
                      isOpen
                        ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold shadow-md"
                        : "border-iidrc-gold bg-iidrc-ivory text-iidrc-navy"
                    }`}
                  >
                    {step.number}
                  </button>

                  {/* Accordion Step Card */}
                  <div
                    className={`overflow-hidden rounded-xl border transition-colors duration-300 ${
                      isOpen
                        ? "border-iidrc-gold bg-iidrc-navy text-iidrc-ivory shadow-lg"
                        : "border-iidrc-navy/20 bg-iidrc-ivory text-iidrc-navy"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setMobileOpenIndex((prev) =>
                          prev === index ? null : index
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <StepIcon
                          className={`h-4 w-4 shrink-0 ${
                            isOpen ? "text-iidrc-gold" : "text-iidrc-navy/70"
                          }`}
                        />
                        <div>
                          <span
                            className={`block text-[11px] font-semibold uppercase tracking-wider ${
                              isOpen
                                ? "text-iidrc-gold"
                                : "text-iidrc-navy/60"
                            }`}
                          >
                            {step.durationBadge}
                          </span>
                          <h3
                            className={`font-serif text-base font-bold ${
                              isOpen ? "text-iidrc-ivory" : "text-iidrc-navy"
                            }`}
                          >
                            {step.shortTitle}
                          </h3>
                        </div>
                      </div>

                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                          isOpen
                            ? "rotate-180 text-iidrc-gold"
                            : "text-iidrc-navy/60"
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-iidrc-gold/25 px-4 pb-5 pt-3.5">
                            <p className="text-sm leading-relaxed text-iidrc-ivory/85">
                              {step.summary}
                            </p>

                            <div className="mt-4 space-y-2.5 text-xs">
                              <div className="rounded-lg border border-iidrc-gold/25 bg-iidrc-ivory/[0.06] p-3">
                                <span className="font-bold uppercase tracking-wider text-iidrc-gold">
                                  Your Part:{" "}
                                </span>
                                <span className="text-iidrc-ivory/90">
                                  {step.yourPart}
                                </span>
                              </div>

                              <div className="rounded-lg border border-iidrc-gold/40 bg-iidrc-gold/10 p-3">
                                <span className="font-bold uppercase tracking-wider text-iidrc-gold">
                                  IIDRC’s Part:{" "}
                                </span>
                                <span className="text-iidrc-ivory">
                                  {step.iidrcPart}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================
            4. BOTTOM CONVERSION NUDGE
           ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 flex flex-col items-center justify-center text-center"
        >
          <Link
            href="/contact"
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-lg bg-iidrc-gold px-8 py-4 text-sm font-bold tracking-wide text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(198,163,67,0.85)]"
          >
            <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
              Start Your Case Today
            </span>
            <ArrowUpRight className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-iidrc-gold" />
          </Link>

          <p className="mt-3 text-xs font-medium text-iidrc-navy/70">
            Takes less than 5 minutes to get started • Dedicated support at every step
          </p>
        </motion.div>
      </div>
    </section>
  );
}