"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowUpRight, ShieldCheck, UserPlus, LogIn } from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Home", href: "/" },
  { id: "solutions", label: "Solutions", href: "#solutions" },
  { id: "process", label: "How It Works", href: "#process" },
  { id: "platform", label: "Platform", href: "#platform" },
  { id: "faq", label: "Rules & FAQ", href: "#faq" },
];

/**
 * Kinetic Rolling Text Component
 * Creates a crisp vertical slot-machine text swap on hover
 */
function AnimatedNavText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex overflow-hidden leading-tight ${className}`}
    >
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 inline-block translate-y-full text-iidrc-gold transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollY } = useScroll();

  // Morph from full-width transparent hero overlay to floating liquid glass
  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 40);
  });

  // Scroll-spy observer: moves the centered menu pill automatically between sections
  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 180;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, []);

  // Lock body scroll when mobile liquid-glass menu is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
    href: string
  ) => {
    setActiveSection(id);
    setMobileMenuOpen(false);

    if (href.startsWith("#")) {
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };
if (pathname?.startsWith("/dashboard")) {
    return null;
  }
  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? "px-3 pt-3 sm:px-6 sm:pt-4" : "px-0 pt-0"
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className={`mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled
              ? "max-w-7xl rounded-xl border border-iidrc-gold/35 bg-iidrc-ivory/75 shadow-[0_14px_40px_-10px_rgba(11,19,43,0.18)] backdrop-blur-xl backdrop-saturate-150"
              : "max-w-[1440px] border-b border-iidrc-navy/10 bg-transparent backdrop-blur-[2px]"
          }`}
        >
          {/* Subtle top specular liquid-glass sheen when scrolled */}
          <div
            className={`pointer-events-none h-[1px] w-full bg-gradient-to-r from-transparent via-iidrc-gold/70 to-transparent transition-opacity duration-500 ${
              isScrolled ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            className={`flex items-center justify-between transition-all duration-500 ${
              isScrolled ? "h-16 px-4 sm:px-6" : "h-20 px-5 sm:px-10"
            }`}
          >
            {/* =====================================================
                1. LEFT: IIDRC GOLD LOGO + "ODR" INSTITUTIONAL BADGE
               ===================================================== */}
            <Link
              href="/"
              onClick={(e) => handleNavClick(e, "hero", "#hero")}
              className="group flex items-center gap-3 focus:outline-none"
            >
              <div className="relative flex items-center">
                <Image
                  src="/images/IIDRC_logo.png"
                  alt="IIDRC - Institutional & Industrial Dispute Resolution Centre"
                  width={126}
                  height={46}
                  priority
                  className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-10"
                />
              </div>

              {/* Vertical Gold Hairline + ODR Tag */}
              <div className="flex items-center gap-2.5 border-l border-iidrc-gold/50 pl-3">
                <div className="flex flex-col">
                  <span className="font-serif text-sm font-bold tracking-[0.18em] text-iidrc-navy transition-colors duration-300 group-hover:text-iidrc-gold sm:text-base">
                    ODR
                  </span>
                  <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-iidrc-navy/70 xl:block">
                    Resolution Portal
                  </span>
                </div>
              </div>
            </Link>

            {/* =====================================================
                2. CENTER: FLOATING LIQUID-GLASS MENU CARD (DESKTOP)
               ===================================================== */}
            <div
              onMouseLeave={() => setHoveredItem(null)}
              className={`hidden items-center gap-1 rounded-lg border p-1 transition-all duration-500 lg:flex ${
                isScrolled
                  ? "border-iidrc-navy/10 bg-iidrc-navy/[0.04]"
                  : "border-iidrc-gold/35 bg-iidrc-ivory/55 shadow-[0_8px_24px_-6px_rgba(11,19,43,0.08)] backdrop-blur-md"
              }`}
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                const isHovered = hoveredItem === item.id;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id, item.href)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    className={`group relative rounded-md px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                      isActive
                        ? "text-iidrc-ivory"
                        : "text-iidrc-navy hover:text-iidrc-navy"
                    }`}
                  >
                    {/* Active Section Sliding Card Pill */}
                    {isActive && (
                      <motion.span
                        layoutId="iidrc-active-section-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-md bg-iidrc-navy shadow-[0_4px_14px_rgba(11,19,43,0.28)]"
                      >
                        {/* Top Gold Accent Line inside Active Pill */}
                        <span className="absolute inset-x-3 top-0 h-[1.5px] bg-iidrc-gold" />
                      </motion.span>
                    )}

                    {/* Hover Liquid Highlight Pill (when hovering inactive tabs) */}
                    {!isActive && isHovered && (
                      <motion.span
                        layoutId="iidrc-hover-section-pill"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 -z-10 rounded-md border border-iidrc-gold/40 bg-iidrc-gold/15"
                      />
                    )}

                    {/* Text with subtle upward kinetic shift */}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? "scale-100 bg-iidrc-gold"
                            : "scale-0 bg-iidrc-gold group-hover:scale-100"
                        }`}
                      />
                      <span className="transition-transform duration-300 group-hover:-translate-y-[1px]">
                        {item.label}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* =====================================================
                3. RIGHT: LOGIN/REGISTER + CONTACT US ACTIONS (DESKTOP)
               ===================================================== */}
            <div className="hidden items-center gap-3 lg:flex">
              {/* Login / Register Secondary Glass Button */}
              <Link
                href="/auth"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md border border-iidrc-navy/25 bg-iidrc-ivory/60 px-4 py-2.5 text-sm font-semibold text-iidrc-navy backdrop-blur-md transition-all duration-300 hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
              >
                <LogIn className="h-4 w-4 text-iidrc-gold transition-transform duration-300 group-hover:translate-x-0.5" />
                <AnimatedNavText text="Login / Register" />
              </Link>

              {/* Contact Us Primary Ochre Gold CTA */}
              <Link
                href="/contact"
                onClick={(e) => handleNavClick(e, "contact", "/contact")}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-iidrc-gold px-5 py-2.5 text-sm font-bold text-iidrc-navy shadow-[0_6px_20px_-4px_rgba(198,163,67,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_-4px_rgba(198,163,67,0.75)]"
              >
                {/* Animated Navy Sweep Overlay on Hover */}
                <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />

                <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
                  Contact Us
                </span>
                <ArrowUpRight className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-iidrc-gold" />
              </Link>
            </div>

            {/* =====================================================
                4. MOBILE HAMBURGER TRIGGER (ANIMATED MORPHING BARS)
               ===================================================== */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="group relative flex h-11 w-11 flex-col items-center justify-center rounded-lg border border-iidrc-gold/45 bg-iidrc-ivory/75 backdrop-blur-md transition-colors duration-300 hover:border-iidrc-gold hover:bg-iidrc-navy lg:hidden"
            >
              <span className="sr-only">Toggle Navigation</span>
              <div className="relative h-4 w-5">
                <motion.span
                  animate={
                    mobileMenuOpen
                      ? { rotate: 45, y: 7 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-0 block h-[2px] w-5 bg-iidrc-navy transition-colors group-hover:bg-iidrc-gold"
                />
                <motion.span
                  animate={
                    mobileMenuOpen
                      ? { opacity: 0, x: 8 }
                      : { opacity: 1, x: 0 }
                  }
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 top-[7px] block h-[2px] w-3.5 bg-iidrc-gold"
                />
                <motion.span
                  animate={
                    mobileMenuOpen
                      ? { rotate: -45, y: -7 }
                      : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-[14px] block h-[2px] w-5 bg-iidrc-navy transition-colors group-hover:bg-iidrc-gold"
                />
              </div>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* =========================================================
          5. MOBILE LIQUID-GLASS OVERLAY MENU (WITH LOGIN/REGISTER)
         ========================================================= */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Blur Veil */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-iidrc-navy/45 backdrop-blur-sm lg:hidden"
            />

            {/* Floating Liquid-Glass Menu Sheet */}
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, y: -20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-3 top-24 z-50 overflow-hidden rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory/90 p-5 shadow-[0_24px_60px_-12px_rgba(11,19,43,0.35)] backdrop-blur-2xl backdrop-saturate-150 sm:inset-x-6 lg:hidden"
            >
              {/* Top Specular Gold Highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-iidrc-gold to-transparent" />

              {/* Navigation Section Links */}
              <div className="flex flex-col space-y-1.5">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 * idx,
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.id, item.href)}
                        className={`flex items-center justify-between rounded-lg px-4 py-3 text-base font-semibold transition-all duration-200 ${
                          isActive
                            ? "border border-iidrc-gold/40 bg-iidrc-navy text-iidrc-ivory shadow-sm"
                            : "text-iidrc-navy hover:bg-iidrc-gold/15"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isActive
                                ? "bg-iidrc-gold"
                                : "bg-iidrc-navy/25"
                            }`}
                          />
                          {item.label}
                        </span>
                        <ArrowUpRight
                          className={`h-4 w-4 ${
                            isActive
                              ? "text-iidrc-gold"
                              : "text-iidrc-navy/50"
                          }`}
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* Gold Hairline Divider */}
              <div className="my-4 h-[1px] w-full bg-gradient-to-r from-transparent via-iidrc-gold/50 to-transparent" />

              {/* Integrated Portal Auth & Contact Actions inside Mobile Menu */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.3 }}
                className="space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  {/* Login Button */}
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory/80 px-4 py-3 text-sm font-bold text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
                  >
                    <LogIn className="h-4 w-4 text-iidrc-gold" />
                    <span>Login</span>
                  </Link>

                  {/* Register Button */}
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-iidrc-navy bg-iidrc-navy px-4 py-3 text-sm font-bold text-iidrc-ivory transition-colors hover:border-iidrc-gold"
                  >
                    <UserPlus className="h-4 w-4 text-iidrc-gold" />
                    <span>Register</span>
                  </Link>
                </div>

                {/* Full-width Contact Us Primary Action */}
                <Link
                  href="/contact"
                  onClick={(e) => handleNavClick(e, "contact", "/contact")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-iidrc-gold px-4 py-3.5 text-sm font-bold text-iidrc-navy shadow-[0_8px_20px_-6px_rgba(198,163,67,0.65)] transition-transform active:scale-[0.99]"
                >
                  <span>Contact Us</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                {/* Institutional Assurance Micro-Footer inside Drawer */}
                <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] font-medium text-iidrc-navy/70">
                  <ShieldCheck className="h-3.5 w-3.5 text-iidrc-gold" />
                  <span>
                    Administered under Arbitration & Conciliation Act, 1996
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}