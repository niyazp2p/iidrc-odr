"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, CheckCircle2, ArrowUpRight, Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  CaseCategory,
  LeadConvertResponse,
  LeadConvertToCasePayload,
  LeadOut,
  UserOut,
} from "@/types/api";
import { CASE_CATEGORIES, inferCategoryFromTopic } from "./LeadHelpers";

interface LeadConvertModalProps {
  lead: LeadOut | null;
  staffUsers: UserOut[];
  onClose: () => void;
  onConverted: () => Promise<void>;
}

export function LeadConvertModal({
  lead,
  staffUsers,
  onClose,
  onConverted,
}: LeadConvertModalProps) {
  const caseManagers = staffUsers.filter((u) => u.role === "CASE_MANAGER");
  const managerOptions =
    caseManagers.length > 0 ? caseManagers : staffUsers;

  const [caseTitle, setCaseTitle] = useState("");
  const [caseCategory, setCaseCategory] = useState<CaseCategory>("ARBITRATION");
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [respondentPhone, setRespondentPhone] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [primaryManagerId, setPrimaryManagerId] = useState("");
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState("");
  const [successResult, setSuccessResult] =
    useState<LeadConvertResponse | null>(null);

  useEffect(() => {
    if (lead) {
      setCaseTitle(
        `${lead.full_name} — ${lead.dispute_path || "Dispute Resolution"}`
      );
      setCaseCategory(inferCategoryFromTopic(lead.dispute_path));
      setRespondentName("");
      setRespondentEmail("");
      setRespondentPhone("");
      setClaimAmount("");
      setPrimaryManagerId(managerOptions[0]?.id || "");
      setError("");
      setSuccessResult(null);
    }
  }, [lead]);

  if (!lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryManagerId) {
      setError("Please select an active Primary Case Manager.");
      return;
    }

    setConverting(true);
    setError("");

    try {
      const payload: LeadConvertToCasePayload = {
        title: caseTitle.trim(),
        category: caseCategory,
        respondent_name: respondentName.trim() || undefined,
        respondent_email: respondentEmail.trim() || undefined,
        respondent_phone: respondentPhone.trim() || undefined,
        claim_amount: claimAmount ? Number(claimAmount) : undefined,
        primary_manager_id: primaryManagerId,
      };

      const res = await apiFetch<LeadConvertResponse>(
        `/leads/${lead.id}/convert`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );

      setSuccessResult(res);
      await onConverted();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Failed to convert lead into active case."
      );
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
          <div>
            <span className="font-mono text-xs font-bold text-iidrc-gold">
              {lead.lead_code} → ACTIVE ODR CASE
            </span>
            <h2 className="font-serif text-lg font-bold">
              Convert Lead &amp; Assign Primary Case Manager
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {successResult ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-iidrc-gold bg-iidrc-navy text-iidrc-gold">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <span className="mt-4 inline-block font-mono text-sm font-bold text-iidrc-gold">
              {successResult.case_number}
            </span>
            <h3 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy">
              Case Registered &amp; Manager Notified
            </h3>
            <p className="mt-2 text-sm text-iidrc-navy/80">
              {successResult.message} Assigned to{" "}
              <strong>{successResult.assigned_manager}</strong>.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-iidrc-navy/25 px-5 py-2.5 text-xs font-bold text-iidrc-navy"
              >
                Back to Leads
              </button>
              <Link
                href={`/dashboard/cases/${successResult.case_id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-5 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm"
              >
                <span>Open Case Workspace</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {error && (
              <div className="rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Official Case Title <span className="text-iidrc-gold">*</span>
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={255}
                value={caseTitle}
                onChange={(e) => setCaseTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Resolution Category <span className="text-iidrc-gold">*</span>
                </label>
                <select
                  value={caseCategory}
                  onChange={(e) =>
                    setCaseCategory(e.target.value as CaseCategory)
                  }
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                >
                  {CASE_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Primary Case Manager <span className="text-iidrc-gold">*</span>
                </label>
                <select
                  required
                  value={primaryManagerId}
                  onChange={(e) => setPrimaryManagerId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                >
                  <option value="">Select Case Manager</option>
                  {managerOptions.map((mgr) => (
                    <option key={mgr.id} value={mgr.id}>
                      {mgr.user_id} — {mgr.full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Respondent Name (Optional)
                </label>
                <input
                  type="text"
                  value={respondentName}
                  onChange={(e) => setRespondentName(e.target.value)}
                  placeholder="Counterparty / Company Name"
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Claim Value (INR, Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  placeholder="e.g., 250000"
                  className="tabular-nums mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Respondent Email
                </label>
                <input
                  type="email"
                  value={respondentEmail}
                  onChange={(e) => setRespondentEmail(e.target.value)}
                  placeholder="respondent@domain.com"
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Respondent Phone
                </label>
                <input
                  type="text"
                  value={respondentPhone}
                  onChange={(e) => setRespondentPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-iidrc-navy/25 px-4 py-2.5 text-xs font-bold text-iidrc-navy"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={converting}
                className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-5 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
              >
                {converting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Create Case &amp; Notify Manager</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}