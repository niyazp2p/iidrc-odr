"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";

const PASSWORD_RULES = [
  {
    id: "length",
    label: "10 to 128 characters",
    test: (pw: string) => pw.length >= 10 && pw.length <= 128,
  },
  {
    id: "upper",
    label: "At least one uppercase letter (A–Z)",
    test: (pw: string) => /[A-Z]/.test(pw),
  },
  {
    id: "lower",
    label: "At least one lowercase letter (a–z)",
    test: (pw: string) => /[a-z]/.test(pw),
  },
  {
    id: "digit",
    label: "At least one number (0–9)",
    test: (pw: string) => /\d/.test(pw),
  },
  {
    id: "special",
    label: "At least one special character (@$!%*?&#^()_-+=)",
    test: (pw: string) => /[@$!%*?&#^()_\-+=]/.test(pw),
  },
];

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("token")?.trim() || "";
  const isConfirmMode = resetToken.length > 0;

  // Stage 1: Request Ticket State
  const [identifier, setIdentifier] = useState("");
  const [reason, setReason] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  // Stage 2: Token Confirmation State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState(false);

  // Shared UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRequestSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!identifier.trim()) {
      setErrorMessage("Please enter your Corporate User ID or Email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch<{ message: string }>("/auth/password-reset/request", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          identifier: identifier.trim(),
          reason: reason.trim() || null,
        }),
      });
      setRequestSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.detail);
      } else {
        setErrorMessage("Network error. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    const allRulesPassed = PASSWORD_RULES.every((rule) =>
      rule.test(newPassword)
    );
    if (!allRulesPassed) {
      setErrorMessage(
        "Please ensure your new password satisfies all 5 security requirements below."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirmation do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch<{ message: string }>("/auth/password-reset/confirm", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          token: resetToken,
          new_password: newPassword,
        }),
      });
      setConfirmSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.detail);
      } else {
        setErrorMessage("Unable to complete password reset. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-iidrc-ivory pt-28 pb-20 text-iidrc-navy sm:pt-32">
      <div className="mx-auto max-w-[680px] px-5 sm:px-8">
        {/* Top Back Navigation */}
        <div className="mb-8">
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 rounded-full border border-iidrc-gold/50 bg-iidrc-ivory px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-iidrc-gold transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span>Back to Staff Login</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-7 shadow-[0_24px_60px_-15px_rgba(11,19,43,0.16)] sm:p-10"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-iidrc-gold/30 via-iidrc-gold to-iidrc-gold/30" />

          {/* =========================================================
              MODE B: COMPLETE APPROVED RESET (?token=...)
             ========================================================= */}
          {isConfirmMode ? (
            confirmSuccess ? (
              <div className="rounded-xl border border-iidrc-gold bg-iidrc-navy p-8 text-center text-iidrc-ivory sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-iidrc-gold bg-iidrc-gold/15 text-iidrc-gold">
                  <CheckCircle2 className="h-7 w-7" />
                </div>

                <span className="mt-5 inline-block text-xs font-bold uppercase tracking-[0.2em] text-iidrc-gold">
                  Credentials Updated
                </span>

                <h1 className="mt-2 font-serif text-2xl font-bold text-iidrc-ivory">
                  New Password Activated
                </h1>

                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-iidrc-ivory/80">
                  Your password has been securely updated and all previous
                  device sessions have been terminated. You may now sign in with
                  your new credentials.
                </p>

                <div className="mt-7">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-7 py-3.5 text-sm font-bold text-iidrc-navy transition-colors hover:bg-iidrc-ivory"
                  >
                    <span>Proceed to Staff Login</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="inline-flex items-center gap-2 rounded-md border border-iidrc-gold/45 bg-iidrc-navy px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>SuperAdmin-Approved Reset</span>
                </div>

                <h1 className="mt-3 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
                  Set Your New Corporate Password
                </h1>

                <p className="mt-2 text-sm text-iidrc-navy/75">
                  This single-use reset link is valid for 30 minutes. Choose a
                  strong password that differs from your previous password.
                </p>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-iidrc-gold" />
                    <div>
                      <p className="text-xs leading-relaxed text-iidrc-ivory/90">
                        {errorMessage}
                      </p>
                      <Link
                        href="/reset-password"
                        className="mt-2 inline-block text-xs font-bold text-iidrc-gold underline"
                      >
                        Submit a new reset request →
                      </Link>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleConfirmSubmit}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                    >
                      New Password <span className="text-iidrc-gold">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="new-password"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Create strong corporate password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory py-3.5 pl-4 pr-12 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-iidrc-navy/60 hover:text-iidrc-navy"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Live Policy Checklist */}
                  <div className="rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-iidrc-navy">
                      Mandatory Password Policy
                    </span>
                    <ul className="mt-2.5 space-y-1.5 text-xs">
                      {PASSWORD_RULES.map((rule) => {
                        const passed = rule.test(newPassword);
                        return (
                          <li
                            key={rule.id}
                            className={`flex items-center gap-2 font-medium ${
                              passed
                                ? "text-iidrc-navy"
                                : "text-iidrc-navy/60"
                            }`}
                          >
                            {passed ? (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-iidrc-gold text-iidrc-navy">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                            ) : (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-iidrc-navy/30">
                                <X className="h-2.5 w-2.5 text-iidrc-navy/40" />
                              </span>
                            )}
                            <span>{rule.label}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                    >
                      Confirm New Password{" "}
                      <span className="text-iidrc-gold">*</span>
                    </label>
                    <input
                      id="confirm-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3.5 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-iidrc-gold px-6 py-4 text-sm font-bold text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all hover:-translate-y-0.5 disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 group-hover:translate-x-0" />
                        <span className="relative z-10 transition-colors group-hover:text-iidrc-ivory">
                          Activate New Password
                        </span>
                        <ArrowUpRight className="relative z-10 h-4 w-4 transition-colors group-hover:text-iidrc-gold" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )
          ) : /* =========================================================
              MODE A: REQUEST SUPERADMIN RESET TICKET
             ========================================================= */
          requestSubmitted ? (
            <div className="rounded-xl border border-iidrc-gold bg-iidrc-navy p-8 text-center text-iidrc-ivory sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-iidrc-gold bg-iidrc-gold/15 text-iidrc-gold">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <span className="mt-5 inline-block text-xs font-bold uppercase tracking-[0.2em] text-iidrc-gold">
                Approval Ticket Queued
              </span>

              <h1 className="mt-2 font-serif text-2xl font-bold text-iidrc-ivory">
                Request Sent to SuperAdmin
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-iidrc-ivory/80">
                If an active back-office account matches those details, a
                password reset ticket has been queued for SuperAdmin review.
                Once approved, a single-use 30-minute reset link will arrive in
                your corporate email.
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="rounded-lg bg-iidrc-gold px-6 py-3 text-sm font-bold text-iidrc-navy transition-colors hover:bg-iidrc-ivory"
                >
                  Return to Staff Login
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="inline-flex items-center gap-2 rounded-md border border-iidrc-gold/45 bg-iidrc-navy px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Governance-Controlled Recovery</span>
              </div>

              <h1 className="mt-3 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
                Request Password Reset Approval
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-iidrc-navy/75">
                For institutional security, back-office password resets require
                SuperAdmin authorization. Submit your Corporate User ID or email
                to open an approval ticket.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-iidrc-gold" />
                  <span className="text-xs leading-relaxed">
                    {errorMessage}
                  </span>
                </div>
              )}

              <form
                onSubmit={handleRequestSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="reset-identifier"
                    className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                  >
                    Corporate User ID or Email{" "}
                    <span className="text-iidrc-gold">*</span>
                  </label>
                  <input
                    id="reset-identifier"
                    type="text"
                    placeholder="e.g., IIDRC-CM-001 or name@iidrc.org"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3.5 text-base text-iidrc-navy placeholder:text-iidrc-navy/40 focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reset-reason"
                    className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy"
                  >
                    Reason for Reset (Optional)
                  </label>
                  <textarea
                    id="reset-reason"
                    rows={3}
                    maxLength={500}
                    placeholder="e.g., Account locked after password expiration or workstation migration"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-3 text-sm text-iidrc-navy placeholder:text-iidrc-navy/40 focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-iidrc-gold px-6 py-4 text-sm font-bold text-iidrc-navy shadow-[0_12px_28px_-6px_rgba(198,163,67,0.65)] transition-all hover:-translate-y-0.5 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting Reset Ticket...</span>
                    </>
                  ) : (
                    <>
                      <span className="absolute inset-0 -translate-x-full bg-iidrc-navy transition-transform duration-300 group-hover:translate-x-0" />
                      <span className="relative z-10 transition-colors group-hover:text-iidrc-ivory">
                        Submit Reset Ticket to SuperAdmin
                      </span>
                      <ArrowUpRight className="relative z-10 h-4 w-4 transition-colors group-hover:text-iidrc-gold" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-iidrc-ivory pt-36">
          <div className="mx-auto max-w-[680px] px-5 sm:px-8">
            <div className="h-[440px] w-full animate-pulse rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5" />
          </div>
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}