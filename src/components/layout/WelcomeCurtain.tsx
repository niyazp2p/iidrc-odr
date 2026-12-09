"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const SESSION_STORAGE_KEY = "iidrc_welcome_seen";

export function WelcomeCurtain() {
  const pathname = usePathname();
  const isBackOfficeRoute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/reset-password");

  const [stage, setStage] = useState<"checking" | "idle" | "boom" | "done">(
    "checking"
  );

  useEffect(() => {
    if (isBackOfficeRoute) {
      setStage("done");
      return;
    }
    try {
      const alreadySeen = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (alreadySeen === "true") {
        setStage("done");
      } else {
        setStage("idle");
      }
    } catch {
      setStage("idle");
    }
  }, [isBackOfficeRoute]);

  useEffect(() => {
    if (!isBackOfficeRoute && (stage === "idle" || stage === "boom")) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [stage, isBackOfficeRoute]);

  const triggerBoomReveal = () => {
    if (stage !== "idle") return;
    setStage("boom");
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors in private browsing
    }
    setTimeout(() => {
      setStage("done");
    }, 920);
  };

  if (isBackOfficeRoute || stage === "checking" || stage === "done") {
    return null;
  }

  const isBooming = stage === "boom";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to IIDRC Online Dispute Resolution"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
    >
      <motion.div
        initial={{ y: "0%" }}
        animate={{ y: isBooming ? "-100%" : "0%" }}
        transition={{
          duration: 0.78,
          delay: isBooming ? 0.12 : 0,
          ease: [0.76, 0, 0.24, 1],
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 border-b border-iidrc-gold/60 bg-iidrc-navy"
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: isBooming ? 0 : 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex justify-center px-5 pt-8 sm:pt-12"
        >
          <span className="text-center text-[10px] font-bold uppercase tracking-[0.24em] text-iidrc-gold/90 sm:text-xs">
            Institutional &amp; Industrial Dispute Resolution Centre
          </span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ y: "0%" }}
        animate={{ y: isBooming ? "100%" : "0%" }}
        transition={{
          duration: 0.78,
          delay: isBooming ? 0.12 : 0,
          ease: [0.76, 0, 0.24, 1],
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 border-t border-iidrc-gold/60 bg-iidrc-navy"
      />

      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{
          opacity: isBooming ? 0 : 0.28,
          scale: isBooming ? 1.8 : 1,
        }}
        transition={{ duration: 0.7 }}
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-3xl sm:h-[540px] sm:w-[540px]"
        style={{
          background:
            "radial-gradient(circle, rgba(198,163,67,0.65) 0%, rgba(11,19,43,0) 70%)",
        }}
      />

      <AnimatePresence>
        {isBooming && (
          <>
            <motion.div
              key="boom-wave-primary"
              initial={{ scale: 0.6, opacity: 0.95 }}
              animate={{ scale: 14, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute z-30 h-44 w-44 rounded-full border-[3px] border-iidrc-gold bg-iidrc-gold/25"
            />
            <motion.div
              key="boom-wave-secondary"
              initial={{ scale: 0.6, opacity: 0.75 }}
              animate={{ scale: 11, opacity: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute z-30 h-44 w-44 rounded-full border border-iidrc-ivory/60"
            />
          </>
        )}
      </AnimatePresence>

      <motion.div
        animate={
          isBooming ? { scale: 1.45, opacity: 0 } : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex flex-col items-center px-6 text-center"
      >
        <motion.button
          type="button"
          onClick={triggerBoomReveal}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Tap IIDRC logo to enter website"
          className="group relative flex h-44 w-44 cursor-pointer items-center justify-center rounded-full focus:outline-none sm:h-52 sm:w-52"
        >
          <motion.span
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
            className="pointer-events-none absolute -inset-4 rounded-full border border-dashed border-iidrc-gold/45 transition-colors duration-300 group-hover:border-iidrc-gold"
          />

          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.12, 0.45] }}
            transition={{
              repeat: Infinity,
              duration: 2.6,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute -inset-1 rounded-full border border-iidrc-gold"
          />

          <motion.div
            initial={{ rotateY: -360, scale: 0.45, opacity: 0 }}
            animate={{ rotateY: 0, scale: 1, opacity: 1 }}
            transition={{
              duration: 1.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformPerspective: 900 }}
            className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-iidrc-gold bg-iidrc-navy shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_0_28px_rgba(198,163,67,0.18)] transition-shadow duration-300 group-hover:shadow-[0_24px_60px_rgba(198,163,67,0.32),inset_0_0_32px_rgba(198,163,67,0.28)]"
          >
            <div className="px-5">
              <Image
                src="/images/IIDRC_logo.png"
                alt="IIDRC Gold Emblem"
                width={160}
                height={60}
                priority
                className="h-auto w-32 object-contain sm:w-36"
              />
            </div>
          </motion.div>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-col items-center"
        >
          <span className="text-xs font-bold uppercase tracking-[0.26em] text-iidrc-gold">
            Welcome
          </span>

          <h1 className="mt-2 font-serif text-2xl font-bold text-iidrc-ivory sm:text-3xl">
            IIDRC Online Dispute Resolution
          </h1>

          <button
            type="button"
            onClick={triggerBoomReveal}
            className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-iidrc-gold/50 bg-iidrc-gold/10 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
          >
            <span className="h-2 w-2 animate-ping rounded-full bg-iidrc-gold" />
            <span>Tap Emblem to Enter</span>
          </button>
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        onClick={triggerBoomReveal}
        initial={{ opacity: 0 }}
        animate={{ opacity: isBooming ? 0 : 0.65 }}
        whileHover={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.4 }}
        className="absolute bottom-7 z-20 text-xs font-medium tracking-widest text-iidrc-ivory/75 underline decoration-iidrc-gold/50 underline-offset-4 transition-colors hover:text-iidrc-gold"
      >
        Skip Intro →
      </motion.button>
    </div>
  );
}