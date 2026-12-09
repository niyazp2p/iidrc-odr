"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ArrowUpRight } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "legal-validity",
    question: "Are decisions and settlements made on IIDRC legally valid in India?",
    answer:
      "Yes. All proceedings on IIDRC follow the Arbitration and Conciliation Act, 1996 and applicable Indian laws. A signed settlement agreement or arbitral award carries the exact same legal weight and enforceability as a civil court decree.",
  },
  {
    id: "court-visit",
    question: "Will I ever need to visit a court or physical office?",
    answer:
      "No. Everything happens online—from filing your request and uploading documents to attending video hearings and digitally signing the final agreement. You can participate from your home or office anywhere in India.",
  },
  {
    id: "timeline",
    question: "How long does it usually take to resolve a dispute?",
    answer:
      "Most mediation and negotiation matters settle within 15 to 30 days, while formal online arbitration typically concludes within 30 to 60 days—saving years compared to traditional court litigation.",
  },
  {
    id: "other-party",
    question: "What if the other party refuses to respond or participate?",
    answer:
      "IIDRC sends verified official notices through email, SMS, and WhatsApp. If your contract includes an arbitration clause and the other side still chooses not to participate after due notice, the independent arbitrator can proceed fairly based on the submitted evidence and issue a binding award.",
  },
  {
    id: "confidentiality",
    question: "Are my business documents and discussions kept private?",
    answer:
      "Completely. Unlike public courtrooms where case records can become public, every file, chat, and video session on IIDRC is encrypted and strictly confidential between the involved parties and your assigned neutral.",
  },
  {
    id: "types-of-disputes",
    question: "What kinds of disputes can be settled through IIDRC?",
    answer:
      "IIDRC handles unpaid business invoices, vendor and supply agreements, MSME payment delays, partnership disagreements, employment and workplace matters, and consumer or commercial contract disputes.",
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative w-full bg-iidrc-ivory py-20 lg:py-28"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-10">
        {/* =========================================================
            1. MINIMAL CENTERED HEADER
           ========================================================= */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-[2px] w-7 bg-iidrc-gold" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-navy">
              Clear Answers
            </span>
            <span className="h-[2px] w-7 bg-iidrc-gold" />
          </div>

          <h2 className="font-serif text-3xl font-bold leading-tight text-iidrc-navy sm:text-4xl lg:text-[2.6rem]">
            Frequently Asked Questions
          </h2>

          <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-iidrc-navy/75">
            Everything you need to know about settling disputes online with
            IIDRC—explained simply.
          </p>
        </motion.div>

        {/* =========================================================
            2. CLEAN ACCORDION LIST
           ========================================================= */}
        <div className="mt-12 divide-y divide-iidrc-navy/15 border-y border-iidrc-gold/55">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openId === item.id;

            return (
              <div key={item.id} className="transition-colors duration-300">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-5 py-5 text-left sm:py-6 focus:outline-none"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`tabular-nums text-xs font-bold tracking-wider transition-colors duration-300 ${
                        isOpen
                          ? "text-iidrc-gold"
                          : "text-iidrc-navy/45 group-hover:text-iidrc-gold"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3
                      className={`font-serif text-base font-bold leading-snug transition-colors duration-300 sm:text-lg ${
                        isOpen
                          ? "text-iidrc-navy"
                          : "text-iidrc-navy/90 group-hover:text-iidrc-navy"
                      }`}
                    >
                      {item.question}
                    </h3>
                  </div>

                  {/* Minimal Ochre Gold / Midnight Navy Toggle Circle */}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold"
                        : "border-iidrc-navy/20 bg-iidrc-ivory text-iidrc-navy group-hover:border-iidrc-gold"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pl-8 pr-4 sm:pl-9 sm:pr-12">
                        <p className="border-l-2 border-iidrc-gold pl-4 text-sm leading-relaxed text-iidrc-navy/80 sm:text-base">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* =========================================================
            3. MINIMAL BOTTOM SUPPORT LINE
           ========================================================= */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-iidrc-gold/45 bg-iidrc-navy px-6 py-5 text-center text-iidrc-ivory sm:flex-row sm:text-left">
          <p className="text-sm font-medium text-iidrc-ivory/90">
            Still have a question about your specific situation?
          </p>

          <Link
            href="/contact"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-iidrc-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy transition-all duration-300 hover:bg-iidrc-ivory"
          >
            <span>Ask Our Team</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}