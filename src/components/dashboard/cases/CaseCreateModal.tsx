"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  CaseCategory,
  CaseCreatePayload,
  CaseOut,
  UserOut,
} from "@/types/api";
import { CASE_CATEGORY_OPTIONS } from "./caseHelpers";

interface CaseCreateModalProps {
  isOpen: boolean;
  staffUsers: UserOut[];
  onClose: () => void;
  onCreated: (createdCase: CaseOut) => void;
}

export function CaseCreateModal({
  isOpen,
  staffUsers,
  onClose,
  onCreated,
}: CaseCreateModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CaseCategory>("ARBITRATION");
  const [claimantName, setClaimantName] = useState("");
  const [claimantEmail, setClaimantEmail] = useState("");
  const [claimantPhone, setClaimantPhone] = useState("");
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [respondentPhone, setRespondentPhone] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [summary, setSummary] = useState("");
  const [primaryManagerId, setPrimaryManagerId] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const caseManagers = staffUsers.filter((u) => u.role === "CASE_MANAGER");
  const managerChoices = caseManagers.length > 0 ? caseManagers : staffUsers;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const payload: CaseCreatePayload = {
        title: title.trim(),
        category,
        claimant_name: claimantName.trim(),
        claimant_email: claimantEmail.trim(),
        claimant_phone: claimantPhone.trim() || undefined,
        respondent_name: respondentName.trim() || undefined,
        respondent_email: respondentEmail.trim() || undefined,
        respondent_phone: respondentPhone.trim() || undefined,
        claim_amount: claimAmount ? Number(claimAmount) : undefined,
        summary: summary.trim() || undefined,
        primary_manager_id: primaryManagerId || null,
      };

      const created = await apiFetch<CaseOut>("/cases", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      onCreated(created);
      setTitle("");
      setClaimantName("");
      setClaimantEmail("");
      setClaimantPhone("");
      setRespondentName("");
      setRespondentEmail("");
      setRespondentPhone("");
      setClaimAmount("");
      setSummary("");
      setPrimaryManagerId("");
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Unable to register new case."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
              Direct Docket Intake
            </span>
            <h2 className="font-serif text-lg font-bold">
              Register New ODR Case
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              Case Title <span className="text-iidrc-gold">*</span>
            </label>
            <input
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Apex Logistics vs. Meridian Supply Co."
              className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Category <span className="text-iidrc-gold">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CaseCategory)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              >
                {CASE_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Primary Case Manager
              </label>
              <select
                value={primaryManagerId}
                onChange={(e) => setPrimaryManagerId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              >
                <option value="">Assign Later</option>
                {managerChoices.map((mgr) => (
                  <option key={mgr.id} value={mgr.id}>
                    {mgr.user_id} — {mgr.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Claimant Name <span className="text-iidrc-gold">*</span>
              </label>
              <input
                type="text"
                required
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Claimant Email <span className="text-iidrc-gold">*</span>
              </label>
              <input
                type="email"
                required
                value={claimantEmail}
                onChange={(e) => setClaimantEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Claimant Phone
              </label>
              <input
                type="text"
                value={claimantPhone}
                onChange={(e) => setClaimantPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Respondent Name
              </label>
              <input
                type="text"
                value={respondentName}
                onChange={(e) => setRespondentName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Respondent Email
              </label>
              <input
                type="email"
                value={respondentEmail}
                onChange={(e) => setRespondentEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Claim Amount (INR)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={claimAmount}
                onChange={(e) => setClaimAmount(e.target.value)}
                className="tabular-nums mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              Dispute Summary
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory p-3 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-iidrc-navy/25 px-4 py-2.5 text-xs font-bold text-iidrc-navy"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-5 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Create Case</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}