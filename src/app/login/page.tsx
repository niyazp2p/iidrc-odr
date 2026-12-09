"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  AlertCircle,
  KeyRound,
  Building2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const { login, isAuthenticated, isLoading } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<{
    status?: number;
    message: string;
  } | null>(null);

  // Redirect already-authenticated staff straight into their workspace
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTarget);
    }
  }, [isLoading, isAuthenticated, redirectTarget, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorBanner(null);

    const trimmedId = identifier.trim();
    if (!trimmedId || !password) {
      setErrorBanner({
        message: "Please enter both your Corporate User ID (or Email) and Password.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        identifier: trimmedId,
        password,
      });
      router.push(redirectTarget);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorBanner({
          status: err.status,
          message: err.detail,
        });
      } else {
        setErrorBanner({
          message: "Unable to reach the IIDRC authentication server. Please verify the backend is running.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-iidrc-ivory pt-28 pb-20 text-iidrc-navy sm:pt-32">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-10">
        {/* Top Return Link */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-iidrc-gold/50 bg-iidrc-ivory px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-iidrc-gold transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span>Public Portal Home</span>
          </Link>

          <span className="hidden items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-navy/70 sm:inline-flex">
            <ShieldCheck className="h-4 w-4 text-iidrc-gold" />
            <span>Secretariat &amp; Operations Access</span>
          </span>
        </div>

        {/* Main Split Access Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 overflow-hidden rounded-2xl border border-iidrc-gold/60 shadow-[0_28px_70px_-15px_rgba(11,19,43,0.22)] lg:grid-cols-12"
        >
          {/* =====================================================
              LEFT PANEL: IMPERIAL MIDNIGHT NAVY SECURITY BRIEFING
             ===================================================== */}
          <div className="surface-navy relative flex flex-col justify-between bg-iidrc-navy p-8 text-iidrc-ivory sm:p-10 lg:col-span-5">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-iidrc-gold/30 via-iidrc-gold to-iidrc-gold/30" />

            <div>
              {/* Institutional Lockup */}
              <div className="flex items-center gap-3">
                <Image
                  src="/images/IIDRC_logo.png"
                  alt="IIDRC Logo"
                  width={116}
                  height={42}
                  className="h-9 w-auto object-contain"
                />
                <div className="border-l border-iidrc-gold/50 pl-3">
                  <span className="block font-serif text-sm font-bold tracking-[0.18em] text-iidrc-gold">
                    ODR CORE
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-iidrc-ivory/70">
                    Internal Office
                  </span>
                </div>
              </div>

              <div className="mt-8 inline-flex items-center gap-2 rounded-md border border-iidrc-gold/40 bg-iidrc-gold/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                <Lock className="h-3.5 w-3.5" />
                <span>Authorized Back-Office Personnel Only</span>
              </div>

              <h1 className="mt-4 font-serif text-2xl font-bold leading-snug text-iidrc-ivory sm:text-3xl">
                IIDRC Secretariat &amp; Case Operations Portal
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-iidrc-ivory/80">
                Restricted workspace for SuperAdmins, Operations Admins, and
                assigned Case Managers administering online dispute resolution
                proceedings.
              </p>

              {/* Role ID Format Guide */}
              <div className="mt-7 space-y-2.5 rounded-xl border border-iidrc-gold/30 bg-iidrc-ivory/[0.04] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-iidrc-gold">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Corporate Identifier Formats</span>
                </div>
                <ul className="space-y-1.5 text-xs text-iidrc-ivory/85">
                  <li className="flex items-center justify-between">
                    <span className="text-iidrc-ivory/70">SuperAdmin:</span>
                    <code className="rounded bg-iidrc-navy px-2 py-0.5 font-mono font-bold text-iidrc-gold">
                      IIDRC-SA-001
                    </code>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-iidrc-ivory/70">Operations Admin:</span>
                    <code className="rounded bg-iidrc-navy px-2 py-0.5 font-mono font-bold text-iidrc-gold">
                      IIDRC-AD-001
                    </code>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-iidrc-ivory/70">Case Manager:</span>
                    <code className="rounded bg-iidrc-navy px-2 py-0.5 font-mono font-bold text-iidrc-gold">
                      IIDRC-CM-001
                    </code>
                  </li>
                </ul>
              </div>
            </div>

            {/* Governance Footnote */}
            <div className="mt-8 border-t border-iidrc-gold/25 pt-5 text-xs leading-relaxed text-iidrc-ivory/70">
              All authentication events, IP addresses, and session rotations are
              recorded in the SHA-256 tamper-evident audit ledger. Public
              self-registration is disabled.
            </div>
          </div>

          {/* =====================================================
              RIGHT PANEL: WARM PARCHMENT IVORY SIGN-IN FORM
             ===================================================== */}
          <div className="bg-iidrc-ivory p-8 sm:p-12 lg:col-span-7">
            <div className="mx-auto max-w-md">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                Credential Verification
              </span>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
                Sign In to Workspace
              </h2>
              <p className="mt-2 text-sm text-iidrc-navy/75">
                Enter your assigned corporate User ID or official IIDRC email
                address.
              </p>

              {/* Dynamic Error / Lockout / Rate-Limit Alert */}
              {errorBanner && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory"
                >
                  {errorBanner.status === 423 || errorBanner.status === 429 ? (
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
                  )}
                  <div>
                    <div className="font-bold text-iidrc-gold">
                      {errorBanner.status === 423
                        ? "Security Lockout Active"
                        : errorBanner.status === 429
                          ? "Rate Limit Reached"
                          : "Authentication Failed"}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-iidrc-ivory/90">
                      {errorBanner.message}
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                {/* Identifier Input */}
                <div>
                  <label
                    htmlFor="identifier"
                    className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                  >
                    Corporate User ID or Email{" "}
                    <span className="text-iidrc-gold">*</span>
                  </label>
                  <input
                    id="identifier"
                    type="text"
                    autoComplete="username"
                    autoFocus
                    placeholder="e.g., IIDRC-SA-001 or admin@iidrc.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3.5 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                  />
                </div>

                {/* Password Input with Visibility Toggle */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                    >
                      Password <span className="text-iidrc-gold">*</span>
                    </label>
                    <Link
                      href="/reset-password"
                      className="inline-flex items-center gap-1 text-xs font-bold text-iidrc-navy underline decoration-iidrc-gold underline-offset-4 transition-colors hover:text-iidrc-gold"
                    >
                      <KeyRound className="h-3 w-3 text-iidrc-gold" />
                      <span>Forgot / Reset Password?</span>
                    </Link>
                  </div>

                  <div className="relative mt-1.5">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your corporate password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory py-3.5 pl-4 pr-12 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 transition-colors focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded p-1 text-iidrc-navy/60 transition-colors hover:text-iidrc-navy"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Primary Ochre Gold Submit CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-iidrc-gold px-6 py-4 text-sm font-bold tracking-wide text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-6px_rgba(198,163,67,0.85)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying Credentials...</span>
                    </>
                  ) : (
                    <>
                      <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0" />
                      <span className="relative z-10 transition-colors duration-300 group-hover:text-iidrc-ivory">
                        Sign In to Back-Office Portal
                      </span>
                      <ArrowUpRight className="relative z-10 h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-iidrc-gold" />
                    </>
                  )}
                </button>
              </form>

              {/* Provisioning Notice */}
              <div className="mt-7 rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-4 text-xs leading-relaxed text-iidrc-navy/80">
                <strong className="font-bold text-iidrc-navy">
                  Need an account or role promotion?
                </strong>{" "}
                Accounts are provisioned exclusively by the IIDRC SuperAdmin or
                Operations Admin. Contact your Secretariat Lead for credential
                allotment.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-iidrc-ivory pt-36">
          <div className="mx-auto max-w-[1160px] px-5 sm:px-10">
            <div className="h-[520px] w-full animate-pulse rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5" />
          </div>
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}