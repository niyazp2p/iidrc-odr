"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ArrowUp,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  Scale,
} from "lucide-react";

interface FooterLinkGroup {
  id: string;
  title: string;
  links: { label: string; href: string }[];
}

const FOOTER_LINK_GROUPS: FooterLinkGroup[] = [
  {
    id: "paths",
    title: "Resolution Paths",
    links: [
      { label: "Online Arbitration", href: "/#solutions" },
      { label: "Online Mediation", href: "/#solutions" },
      { label: "Online Negotiation", href: "/#solutions" },
      { label: "Online Conciliation", href: "/#solutions" },
      { label: "Business & MSME Recovery", href: "/contact?service=msme" },
    ],
  },
  {
    id: "institution",
    title: "Institution & Portal",
    links: [
      { label: "How It Works", href: "/#process" },
      { label: "Inside the Platform", href: "/#platform" },
      { label: "Staff Portal Login", href: "/login" },
      { label: "Join as a Neutral", href: "/contact" },
      { label: "Rules & FAQs", href: "/#faq" },
    ],
  },
  {
    id: "legal",
    title: "Rules, Clauses & Policies",
    links: [
      { label: "Arbitration & Mediation Rules", href: "/#faq" },
      { label: "Model Dispute Clause", href: "/contact" },
      { label: "Fee Schedule", href: "/#faq" },
      { label: "Code of Conduct for Neutrals", href: "/#faq" },
      { label: "Privacy Policy & Terms of Use", href: "/#faq" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(
    "paths"
  );

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/reset-password")
  ) {
    return null;
  }

  const toggleMobileGroup = (id: string) => {
    setOpenMobileGroup((prev) => (prev === id ? null : id));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="contact"
      className="surface-navy relative w-full border-t-2 border-iidrc-gold bg-iidrc-navy text-iidrc-ivory"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none h-[1px] w-full bg-gradient-to-r from-transparent via-iidrc-gold to-transparent"
      />

      <div className="mx-auto max-w-[1380px] px-5 pt-16 pb-10 sm:px-10 lg:pt-20">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory/[0.03] lg:grid-cols-12">
          <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:border-r lg:border-iidrc-gold/30">
            <div>
              <div className="mb-3 inline-flex items-center gap-2.5">
                <span className="h-[2px] w-6 bg-iidrc-gold" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                  Begin Your Resolution
                </span>
              </div>

              <h2 className="font-serif text-2xl font-bold leading-snug text-iidrc-ivory sm:text-3xl">
                Ready to Settle a Dispute Without Court Delays?
              </h2>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-iidrc-ivory/80 sm:text-base">
                Start your online request in minutes or speak directly with our
                resolution desk for step-by-step guidance.
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-iidrc-gold px-6 py-3.5 text-sm font-bold text-iidrc-navy shadow-[0_10px_24px_-6px_rgba(198,163,67,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-iidrc-ivory"
              >
                <span>Start a Case</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-iidrc-ivory/35 px-6 py-3.5 text-sm font-bold text-iidrc-ivory transition-colors duration-300 hover:border-iidrc-gold hover:text-iidrc-gold"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-iidrc-gold/30 bg-iidrc-gold/[0.06] p-7 sm:p-9 lg:col-span-5 lg:border-t-0">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                <Scale className="h-4 w-4" />
                <span>Join Our Neutral Panel</span>
              </div>

              <h3 className="font-serif text-xl font-bold leading-snug text-iidrc-ivory sm:text-2xl">
                Are You an Arbitrator, Mediator, or Conciliator?
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-iidrc-ivory/80">
                Join IIDRC’s independent panel of retired judges, legal
                practitioners, and industry experts shaping fair online justice.
              </p>
            </div>

            <div className="mt-7">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-1.5 text-sm font-bold text-iidrc-gold underline decoration-iidrc-gold/60 decoration-2 underline-offset-4 transition-colors hover:text-iidrc-ivory"
              >
                <span>Apply for Empanelment</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 border-b border-iidrc-gold/30 pb-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:pr-6">
            <Link href="/#hero" className="inline-flex items-center gap-3">
              <Image
                src="/images/IIDRC_logo.png"
                alt="IIDRC - Institutional & Industrial Dispute Resolution Centre"
                width={134}
                height={48}
                className="h-10 w-auto object-contain"
              />
              <div className="border-l border-iidrc-gold/50 pl-3">
                <span className="block font-serif text-base font-bold tracking-[0.18em] text-iidrc-ivory">
                  ODR
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-iidrc-gold">
                  Resolution Portal
                </span>
              </div>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-iidrc-ivory/80">
              Institutional &amp; Industrial Dispute Resolution Centre — an
              independent, technology-driven platform for fast, confidential,
              and legally binding online resolution.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-iidrc-ivory/85">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-iidrc-gold" />
                <span>B-28, Noida - 132, UP - 201304</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-iidrc-gold" />
                <a
                  href="tel:+911140000000"
                  className="tabular-nums transition-colors hover:text-iidrc-gold"
                >
                  +91 (11) 4000-0000
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-iidrc-gold" />
                <a
                  href="mailto:support@iidrc.com"
                  className="transition-colors hover:text-iidrc-gold"
                >
                  support@iidrc.com
                </a>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IIDRC on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-iidrc-gold/45 text-xs font-bold text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
              >
                in
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IIDRC on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-iidrc-gold/45 text-xs font-bold text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
              >
                X
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IIDRC on YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-iidrc-gold/45 text-xs font-bold text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
              >
                YT
              </a>
            </div>
          </div>

          <div className="hidden lg:col-span-8 lg:grid lg:grid-cols-3 lg:gap-8">
            {FOOTER_LINK_GROUPS.map((group) => (
              <div key={group.id}>
                <h4 className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                  {group.title}
                </h4>
                <ul className="mt-5 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-sm text-iidrc-ivory/80 transition-colors duration-200 hover:text-iidrc-gold"
                      >
                        <span className="h-1 w-1 rounded-full bg-iidrc-gold/0 transition-all duration-200 group-hover:bg-iidrc-gold" />
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="divide-y divide-iidrc-gold/25 border-y border-iidrc-gold/25 lg:hidden">
            {FOOTER_LINK_GROUPS.map((group) => {
              const isOpen = openMobileGroup === group.id;
              return (
                <div key={group.id}>
                  <button
                    type="button"
                    onClick={() => toggleMobileGroup(group.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between py-4 text-left"
                  >
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                      {group.title}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-iidrc-gold transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="space-y-3 overflow-hidden pb-5"
                      >
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              className="block text-sm text-iidrc-ivory/80 transition-colors hover:text-iidrc-gold"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-8">
          <p className="text-xs leading-relaxed text-iidrc-ivory/65">
            <strong className="font-semibold text-iidrc-gold">
              Institutional Disclaimer:
            </strong>{" "}
            IIDRC is an independent dispute resolution institution and online
            technology platform. IIDRC is not a law firm and does not provide
            legal advice or legal representation. All arbitration, mediation,
            negotiation, and conciliation proceedings are conducted by
            independent neutrals in accordance with applicable Indian laws.
          </p>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-iidrc-gold/20 pt-6 text-xs text-iidrc-ivory/75 sm:flex-row">
            <p>
              © 2026 Institutional &amp; Industrial Dispute Resolution Centre
              (IIDRC). All Rights Reserved.
            </p>

            <div className="flex items-center gap-5">
              <span className="hidden text-iidrc-ivory/65 md:inline">
                Administered under the Arbitration &amp; Conciliation Act, 1996
              </span>

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                className="group inline-flex items-center gap-1.5 rounded-full border border-iidrc-gold/45 px-3.5 py-1.5 text-xs font-bold text-iidrc-gold transition-all duration-300 hover:bg-iidrc-gold hover:text-iidrc-navy"
              >
                <span>Back to Top</span>
                <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}