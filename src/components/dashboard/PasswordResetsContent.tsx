"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  KeyRound,
  X,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  PasswordResetTicketOut,
  ResetRequestStatus,
  ResetTicketDecisionPayload,
} from "@/types/api";

const TICKET_TABS: Array<{ label: string; value: ResetRequestStatus | "ALL" }> =
  [
    { label: "Pending Review", value: "PENDING" },
    { label: "Approved", value: "APPROVED" },
    { label: "Consumed", value: "CONSUMED" },
    { label: "Rejected", value: "REJECTED" },
    { label: "All Tickets", value: "ALL" },
  ];

export function PasswordResetsContent() {
  const [tickets, setTickets] = useState<PasswordResetTicketOut[]>([]);
  const [statusFilter, setStatusFilter] = useState<ResetRequestStatus | "ALL">(
    "PENDING"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Decision Modal State
  const [decisionTicket, setDecisionTicket] =
    useState<PasswordResetTicketOut | null>(null);
  const [decisionAction, setDecisionAction] = useState<"approve" | "reject">(
    "approve"
  );
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query =
        statusFilter !== "ALL" ? `?status_filter=${statusFilter}` : "";
      const data = await apiFetch<PasswordResetTicketOut[]>(
        `/admin/password-resets${query}`
      );
      setTickets(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Failed to load password reset queue."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const openDecision = (
    ticket: PasswordResetTicketOut,
    action: "approve" | "reject"
  ) => {
    setDecisionTicket(ticket);
    setDecisionAction(action);
    setReviewerNotes("");
  };

  const handleConfirmDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionTicket) return;
    setSubmitting(true);
    setError("");

    try {
      const payload: ResetTicketDecisionPayload = {
        reviewer_notes: reviewerNotes.trim() || null,
      };
      const res = await apiFetch<{ message: string }>(
        `/admin/password-resets/${decisionTicket.id}/${decisionAction}`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      setDecisionTicket(null);
      setToast(res.message);
      setTimeout(() => setToast(""), 5000);
      await loadTickets();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Action could not be completed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
          SuperAdmin Authorization Queue
        </span>
        <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
          Password Reset Approval Tickets
        </h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TICKET_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-bold uppercase tracking-wider ${
              statusFilter === tab.value
                ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold shadow-sm"
                : "border-iidrc-navy/15 bg-iidrc-ivory text-iidrc-navy/75 hover:border-iidrc-gold"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-52 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
          <Loader2 className="h-6 w-6 animate-spin text-iidrc-navy" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory p-12 text-center">
          <KeyRound className="mx-auto h-8 w-8 text-iidrc-gold" />
          <p className="mt-3 font-serif text-lg font-bold text-iidrc-navy">
            No reset tickets in this queue
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.12em] text-iidrc-gold">
                  <th className="px-4 py-3.5">Ticket</th>
                  <th className="px-4 py-3.5">Requester</th>
                  <th className="px-4 py-3.5">Reason &amp; Network</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Requested</th>
                  <th className="px-4 py-3.5 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-iidrc-navy/10 text-sm">
                {tickets.map((t) => (
                  <tr
                    key={t.id}
                    className="transition-colors hover:bg-iidrc-navy/[0.03]"
                  >
                    <td className="whitespace-nowrap px-4 py-4 align-top">
                      <span className="rounded bg-iidrc-navy px-2.5 py-1 font-mono text-xs font-bold text-iidrc-gold">
                        {t.ticket_code}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="font-bold text-iidrc-navy">
                        {t.full_name}{" "}
                        <span className="font-mono text-xs text-iidrc-navy/70">
                          ({t.user_id})
                        </span>
                      </div>
                      <div className="text-xs text-iidrc-navy/75">
                        {t.email} • {t.role}
                      </div>
                    </td>

                    <td className="max-w-xs px-4 py-4 align-top text-xs">
                      <p className="text-iidrc-navy/90">
                        {t.requester_reason || "No reason specified"}
                      </p>
                      <span className="mt-1 block font-mono text-[11px] text-iidrc-navy/55">
                        IP: {t.requester_ip || "Unknown"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top">
                      <span className="rounded-full border border-iidrc-gold/60 bg-iidrc-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-iidrc-navy">
                        {t.status}
                      </span>
                    </td>

                    <td className="tabular-nums whitespace-nowrap px-4 py-4 align-top text-xs text-iidrc-navy/75">
                      {new Date(t.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right align-top">
                      {t.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDecision(t, "approve")}
                            className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-3 py-1.5 text-xs font-bold text-iidrc-navy shadow-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openDecision(t, "reject")}
                            className="inline-flex items-center gap-1 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-1.5 text-xs font-bold text-iidrc-navy hover:bg-iidrc-navy hover:text-iidrc-gold"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs italic text-iidrc-navy/55">
                          {t.reviewer_notes || "Reviewed"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Decision Confirmation Modal */}
      {decisionTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
              <div>
                <span className="font-mono text-xs font-bold text-iidrc-gold">
                  {decisionTicket.ticket_code} • {decisionTicket.user_id}
                </span>
                <h2 className="font-serif text-lg font-bold">
                  {decisionAction === "approve"
                    ? "Approve Reset & Dispatch Link"
                    : "Reject Password Reset Ticket"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDecisionTicket(null)}
                className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmDecision} className="space-y-4 p-6">
              <p className="text-xs leading-relaxed text-iidrc-navy/85">
                {decisionAction === "approve"
                  ? `Approving will immediately revoke all active sessions for ${decisionTicket.user_id} and send a single-use 30-minute reset link to ${decisionTicket.email}.`
                  : `Rejecting will close ticket ${decisionTicket.ticket_code} without issuing a reset token.`}
              </p>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Reviewer Notes (Optional)
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Logged in immutable audit trail..."
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
                <button
                  type="button"
                  onClick={() => setDecisionTicket(null)}
                  className="rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy"
                >
                  {submitting
                    ? "Processing..."
                    : decisionAction === "approve"
                      ? "Approve & Send Link"
                      : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}