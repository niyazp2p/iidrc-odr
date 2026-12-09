"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Clock,
  Scale,
  Building2,
} from "lucide-react";
import {
  contactFormSchema,
  ContactFormValues,
  INDIAN_STATES_AND_UTS,
} from "@/lib/validations/contact";
import { apiFetch, ApiError } from "@/lib/api";
import type { LeadCreatePublic, LeadOut } from "@/types/api";

const TOPIC_LABELS: Record<string, string> = {
  arbitration: "Online Arbitration Inquiry",
  mediation: "Online Mediation Inquiry",
  negotiation: "Online Negotiation Inquiry",
  conciliation: "Online Conciliation Inquiry",
  commercial: "Business & MSME Payment Recovery",
  msme: "Business & MSME Payment Recovery",
  institutional: "Institutional & Workplace Redressal",
};

function ContactInner() {
  const searchParams = useSearchParams();
  const rawTopic =
    searchParams.get("path") || searchParams.get("service") || "";
  const preselectedTopic = TOPIC_LABELS[rawTopic.toLowerCase()] || "";

  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [serverMessage, setServerMessage] = useState<string>("");
  const [submittedName, setSubmittedName] = useState<string>("");
  const [submittedLeadCode, setSubmittedLeadCode] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      state: "",
      landmark: "",
      pincode: "",
      message: "",
      topic: preselectedTopic,
      website: "",
    },
  });

  const messageValue = watch("message") || "";

  const scrollToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const formEl = document.getElementById("contact-form-stage");
    if (formEl) {
      e.preventDefault();
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitStatus("submitting");
    setServerMessage("");

    try {
      const payload: LeadCreatePublic = {
        name: values.name,
        phone: values.phone,
        email: values.email,
        state: values.state,
        landmark: values.landmark,
        pincode: values.pincode,
        message: values.message,
        topic: preselectedTopic || values.topic || null,
        website: values.website || null,
      };

      const createdLead = await apiFetch<LeadOut>("/leads", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(payload),
      });

      setSubmittedName(createdLead.full_name || values.name);
      setSubmittedLeadCode(createdLead.lead_code);
      setSubmitStatus("success");
      reset();
    } catch (err) {
      setSubmitStatus("error");
      if (err instanceof ApiError) {
        setServerMessage(err.detail);
      } else {
        setServerMessage(
          "Network error. Please ensure the server is reachable and try again."
        );
      }
    }
  };

  return (
    <div className="w-full bg-iidrc-ivory text-iidrc-navy">
      {/* =========================================================
          1. DEDICATED CONTACT HERO SECTION (FULL-VIEW SUPREME COURT CANVAS)
         ========================================================= */}
      <section className="relative flex min-h-[68vh] w-full items-center overflow-hidden pt-28 pb-16 lg:min-h-[72vh] lg:pt-36 lg:pb-24">
        <div className="pointer-events-none absolute inset-0 z-0">
          <Image
            src="/images/main.png"
            alt="Supreme Court of India architectural view"
            fill
            loading="eager"
            quality={95}
            sizes="100vw"
            className="object-cover object-center scale-[1.01]"
          />

          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(244, 241, 234, 0.95) 0%, rgba(244, 241, 234, 0.88) 48%, rgba(244, 241, 234, 0.50) 76%, rgba(11, 19, 43, 0.30) 100%)",
            }}
          />

          <div
            className="lg:hidden absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(244, 241, 234, 0.92) 0%, rgba(244, 241, 234, 0.82) 68%, rgba(244, 241, 234, 0.72) 100%)",
            }}
          />

          <div
            className="absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                "linear-gradient(to top, #F4F1EA 10%, rgba(244, 241, 234, 0) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-10">
          <div className="flex flex-col items-center text-center lg:max-w-3xl lg:items-start lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6"
            >
              <Link
                href="/"
                className="group inline-flex items-center gap-2 rounded-full border border-iidrc-gold/45 bg-iidrc-ivory/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-navy backdrop-blur-md transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-iidrc-gold transition-transform duration-300 group-hover:-translate-x-0.5" />
                <span>Back to Home</span>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mb-4 flex items-center gap-3"
            >
              <span className="h-[2px] w-8 bg-iidrc-gold" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-navy">
                IIDRC Resolution Desk
              </span>
              <span className="h-[2px] w-8 bg-iidrc-gold lg:hidden" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="font-serif text-4xl font-bold leading-[1.15] text-iidrc-navy sm:text-5xl lg:text-[3.4rem]"
            >
              We Are Here to Help You{" "}
              <span className="relative inline-block">
                Move Forward.
                <span className="absolute inset-x-0 bottom-1 -z-10 h-2.5 bg-iidrc-gold/35" />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-iidrc-navy/85 sm:text-lg"
            >
              Whether you want to start an online dispute resolution, ask a
              simple question about how it works, or partner with IIDRC—our
              team responds with clarity and care.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row lg:justify-start"
            >
              <a
                href="#contact-form-stage"
                onClick={scrollToForm}
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-iidrc-gold px-7 py-4 text-sm font-bold tracking-wide text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
              >
                <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
                <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
                  Send Us a Message
                </span>
                <ArrowDown className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-y-0.5 group-hover:text-iidrc-gold" />
              </a>

              <a
                href="tel:+911140000000"
                className="tabular-nums inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-iidrc-navy bg-iidrc-ivory/85 px-7 py-3.5 text-sm font-bold text-iidrc-navy backdrop-blur-md transition-colors hover:bg-iidrc-navy hover:text-iidrc-ivory sm:w-auto"
              >
                <Phone className="h-4 w-4 text-iidrc-gold" />
                <span>+91 (11) 4000-0000</span>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. QUICK DIRECT CHANNELS STRIP
         ========================================================= */}
      <section className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-10">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <a
            href="tel:+911140000000"
            className="group flex items-center gap-4 rounded-xl border border-iidrc-gold/45 bg-iidrc-navy p-5 text-iidrc-ivory shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-iidrc-gold/40 bg-iidrc-gold/15 text-iidrc-gold">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                Call Resolution Desk
              </span>
              <span className="tabular-nums mt-0.5 block font-serif text-lg font-bold text-iidrc-ivory">
                +91 (11) 4000-0000
              </span>
              <span className="block text-xs text-iidrc-ivory/70">
                Mon – Sat, 9:30 AM – 6:30 PM IST
              </span>
            </div>
          </a>

          <a
            href="mailto:support@iidrc.com"
            className="group flex items-center gap-4 rounded-xl border border-iidrc-gold/45 bg-iidrc-navy p-5 text-iidrc-ivory shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-iidrc-gold/40 bg-iidrc-gold/15 text-iidrc-gold">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                Official Secretariat Email
              </span>
              <span className="mt-0.5 block font-serif text-lg font-bold text-iidrc-ivory">
                support@iidrc.com
              </span>
              <span className="block text-xs text-iidrc-ivory/70">
                Typical response within 24 hours
              </span>
            </div>
          </a>

          <div className="flex items-center gap-4 rounded-xl border border-iidrc-gold/45 bg-iidrc-navy p-5 text-iidrc-ivory shadow-lg">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-iidrc-gold/40 bg-iidrc-gold/15 text-iidrc-gold">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                B-28 Noida - 132
              </span>
              <span className="mt-0.5 block font-serif text-lg font-bold text-iidrc-ivory">
                Uttar Pradesh - 201304, India
              </span>
              <span className="block text-xs text-iidrc-ivory/70">
                Serving all 28 States &amp; 8 UTs online
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. MAIN FORM & SECRETARIAT STAGE
         ========================================================= */}
      <section
        id="contact-form-stage"
        className="mx-auto max-w-[1320px] px-5 pt-16 pb-24 sm:px-10 lg:pt-20 lg:pb-28"
      >
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 lg:order-2 lg:col-span-7"
          >
            <div className="relative overflow-hidden rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-6 shadow-[0_24px_60px_-15px_rgba(11,19,43,0.12)] sm:p-9">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-iidrc-gold/40 via-iidrc-gold to-iidrc-gold/40" />

              <AnimatePresence mode="wait">
                {submitStatus === "success" ? (
                  <motion.div
                    key="success-card"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-xl border border-iidrc-gold bg-iidrc-navy p-8 text-center text-iidrc-ivory sm:p-12"
                  >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-iidrc-gold bg-iidrc-gold/15 text-iidrc-gold">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>

                    <span className="mt-6 inline-block text-xs font-bold uppercase tracking-[0.2em] text-iidrc-gold">
                      Inquiry Registered
                    </span>

                    <h2 className="mt-2 font-serif text-2xl font-bold text-iidrc-ivory sm:text-3xl">
                      Thank You, {submittedName}
                    </h2>

                    {submittedLeadCode && (
                      <div className="mx-auto mt-5 inline-flex flex-col items-center rounded-xl border border-iidrc-gold/55 bg-iidrc-ivory/[0.06] px-6 py-3">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                          Official Reference Number
                        </span>
                        <span className="tabular-nums mt-1 font-serif text-xl font-bold tracking-wider text-iidrc-ivory">
                          {submittedLeadCode}
                        </span>
                      </div>
                    )}

                    <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-iidrc-ivory/80 sm:text-base">
                      Your inquiry has been logged with the IIDRC Secretariat
                      and an acknowledgment email has been dispatched. One of
                      our resolution coordinators will contact you shortly.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedLeadCode("");
                          setSubmitStatus("idle");
                        }}
                        className="rounded-lg bg-iidrc-gold px-6 py-3 text-sm font-bold text-iidrc-navy transition-colors hover:bg-iidrc-ivory"
                      >
                        Send Another Message
                      </button>

                      <Link
                        href="/"
                        className="rounded-lg border border-iidrc-gold/45 px-6 py-3 text-sm font-semibold text-iidrc-ivory transition-colors hover:border-iidrc-gold hover:text-iidrc-gold"
                      >
                        Return to Homepage
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <form
                    key="lead-form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="space-y-6"
                  >
                    {preselectedTopic && (
                      <div className="inline-flex items-center gap-2 rounded-lg border border-iidrc-gold/55 bg-iidrc-navy px-3.5 py-1.5 text-xs font-bold text-iidrc-gold">
                        <span className="h-1.5 w-1.5 rounded-full bg-iidrc-gold" />
                        <span>Selected Topic: {preselectedTopic}</span>
                      </div>
                    )}

                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      {...register("website")}
                    />

                    {submitStatus === "error" && serverMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-lg border border-iidrc-navy bg-iidrc-navy p-4 text-sm text-iidrc-ivory"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-iidrc-gold" />
                        <span>{serverMessage}</span>
                      </div>
                    )}

                    <div>
                      <h2 className="font-serif text-lg font-bold text-iidrc-navy">
                        1. Your Contact Details
                      </h2>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="name"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            Full Name <span className="text-iidrc-gold">*</span>
                          </label>
                          <input
                            id="name"
                            type="text"
                            autoComplete="name"
                            placeholder="e.g., Aarav Sharma"
                            {...register("name")}
                            className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                          />
                          {errors.name && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.name.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="phone"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            Phone Number{" "}
                            <span className="text-iidrc-gold">*</span>
                          </label>
                          <div className="relative mt-1.5 flex items-center">
                            <span className="tabular-nums pointer-events-none absolute left-3.5 border-r border-iidrc-navy/20 pr-2.5 text-sm font-bold text-iidrc-navy/75">
                              +91
                            </span>
                            <input
                              id="phone"
                              type="tel"
                              inputMode="numeric"
                              maxLength={10}
                              autoComplete="tel-national"
                              placeholder="9876543210"
                              {...register("phone")}
                              className="tabular-nums w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory py-3 pl-14 pr-4 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                            />
                          </div>
                          {errors.phone && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.phone.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="email"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            Email Address{" "}
                            <span className="text-iidrc-gold">*</span>
                          </label>
                          <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="aarav@company.com"
                            {...register("email")}
                            className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                          />
                          {errors.email && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-iidrc-gold/45 bg-iidrc-navy/[0.03] p-5">
                      <h2 className="font-serif text-lg font-bold text-iidrc-navy">
                        2. Your Address Details
                      </h2>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="state"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            State / UT <span className="text-iidrc-gold">*</span>
                          </label>
                          <select
                            id="state"
                            {...register("state")}
                            className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-3 text-base text-iidrc-navy transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                          >
                            <option value="">Select State / UT</option>
                            {INDIAN_STATES_AND_UTS.map((stateName) => (
                              <option key={stateName} value={stateName}>
                                {stateName}
                              </option>
                            ))}
                          </select>
                          {errors.state && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.state.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="pincode"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            Pincode <span className="text-iidrc-gold">*</span>
                          </label>
                          <input
                            id="pincode"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            autoComplete="postal-code"
                            placeholder="e.g., 110001"
                            {...register("pincode")}
                            className="tabular-nums mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                          />
                          {errors.pincode && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.pincode.message}
                            </p>
                          )}
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="landmark"
                            className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                          >
                            Nearest Landmark{" "}
                            <span className="text-iidrc-gold">*</span>
                          </label>
                          <input
                            id="landmark"
                            type="text"
                            placeholder="e.g., Near Connaught Place Metro / Opposite High Court"
                            {...register("landmark")}
                            className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                          />
                          {errors.landmark && (
                            <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                              {errors.landmark.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="message"
                          className="block font-serif text-lg font-bold text-iidrc-navy"
                        >
                          3. Your Message{" "}
                          <span className="text-iidrc-gold">*</span>
                        </label>
                        <span className="tabular-nums text-xs text-iidrc-navy/55">
                          {messageValue.length} / 2000
                        </span>
                      </div>

                      <textarea
                        id="message"
                        rows={4}
                        placeholder="Tell us briefly about your dispute or inquiry in plain words..."
                        {...register("message")}
                        className="mt-2.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs font-semibold text-iidrc-navy">
                          {errors.message.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitStatus === "submitting"}
                      className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-lg bg-iidrc-gold px-7 py-4 text-sm font-bold tracking-wide text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(198,163,67,0.85)] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {submitStatus === "submitting" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending Your Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
                          <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
                            Send Message to IIDRC
                          </span>
                          <ArrowUpRight className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-iidrc-gold" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.6,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="order-2 space-y-6 lg:order-1 lg:col-span-5"
          >
            <div className="surface-navy relative overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-navy p-7 text-iidrc-ivory shadow-[0_24px_60px_-15px_rgba(11,19,43,0.35)] sm:p-8">
              <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-iidrc-gold to-transparent" />

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                <Clock className="h-4 w-4" />
                <span>What Happens Next</span>
              </div>

              <h2 className="mt-2.5 font-serif text-2xl font-bold text-iidrc-ivory">
                Simple, Guided Support From Day One
              </h2>

              <ul className="mt-6 space-y-4 text-sm leading-relaxed text-iidrc-ivory/85">
                <li className="flex items-start gap-3">
                  <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-iidrc-gold/50 bg-iidrc-gold/15 text-xs font-bold text-iidrc-gold">
                    1
                  </span>
                  <span>
                    <strong className="text-iidrc-ivory">
                      Immediate Routing:
                    </strong>{" "}
                    Your details go straight to our regional case coordination
                    desk.
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-iidrc-gold/50 bg-iidrc-gold/15 text-xs font-bold text-iidrc-gold">
                    2
                  </span>
                  <span>
                    <strong className="text-iidrc-ivory">
                      Path Recommendation:
                    </strong>{" "}
                    We help you see whether Arbitration, Mediation, Negotiation,
                    or Conciliation fits best.
                  </span>
                </li>

                <li className="flex items-start gap-3">
                  <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-iidrc-gold/50 bg-iidrc-gold/15 text-xs font-bold text-iidrc-gold">
                    3
                  </span>
                  <span>
                    <strong className="text-iidrc-ivory">
                      Personal Callback:
                    </strong>{" "}
                    A coordinator contacts you within 1 business day—zero
                    pressure or obligation.
                  </span>
                </li>
              </ul>

              <div className="mt-7 flex items-center gap-2.5 rounded-lg border border-iidrc-gold/30 bg-iidrc-ivory/[0.05] px-4 py-3 text-xs text-iidrc-ivory/85">
                <ShieldCheck className="h-4 w-4 shrink-0 text-iidrc-gold" />
                <span>
                  100% confidential. Your information is never shared with third
                  parties.
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory p-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
                <div>
                  <h3 className="font-serif text-base font-bold text-iidrc-navy">
                    Enterprise &amp; MSME Partnerships
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-iidrc-navy/75 sm:text-sm">
                    Looking to add an IIDRC online dispute clause to your
                    company contracts? Mention it in your message for priority
                    onboarding.
                  </p>
                </div>
              </div>

              <div className="my-4 h-[1px] w-full bg-iidrc-navy/10" />

              <div className="flex items-start gap-3.5">
                <Scale className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
                <div>
                  <h3 className="font-serif text-base font-bold text-iidrc-navy">
                    Arbitrators &amp; Mediators
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-iidrc-navy/75 sm:text-sm">
                    Interested in joining our independent panel of neutrals?
                    Share your credentials and city above.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export function ContactPageContent() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-iidrc-ivory pt-36">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
            <div className="h-[540px] w-full animate-pulse rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5" />
          </div>
        </div>
      }
    >
      <ContactInner />
    </Suspense>
  );
}