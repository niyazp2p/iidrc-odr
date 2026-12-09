"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  ArrowUpRight,
  IndianRupee,
  Users,
  History,
  Loader2,
  User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CaseManagerHistoryOut, CaseOut } from "@/types/api";
import {
  formatCaseCategoryLabel,
  formatCaseStatusLabel,
  getCaseStatusBadgeClass,
} from "./caseHelpers";

interface CaseQuickViewModalProps {
  caseItem: CaseOut | null;
  onClose: () => void;
}

export function CaseQuickViewModal({
  caseItem,
  onClose,
}: CaseQuickViewModalProps) {
  const [history, setHistory] = useState<CaseManagerHistoryOut[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      if (!caseItem) return;
      setLoadingHistory(true);
      try {
        const res = await apiFetch<CaseManagerHistoryOut[]>(
          `/cases/${caseItem.id}/managers/history`
        );
        if (active) setHistory(res);
      } catch {
        if (active) setHistory([]);
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [caseItem]);

  if (!caseItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        {/* Midnight Navy Header */}
        <div className="flex items-start justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-5 text-iidrc-ivory">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-iidrc-gold px-2.5 py-0.5 font-mono text-xs font-bold text-iidrc-navy">
                {caseItem.case_number}
              </span>
              <span className="rounded border border-iidrc-gold/50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-iidrc-gold">
                {formatCaseCategoryLabel(caseItem.category)}
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getCaseStatusBadgeClass(
                  caseItem.status
                )}`}
              >
                {formatCaseStatusLabel(caseItem.status)}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-xl font-bold text-iidrc-ivory">
              {caseItem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case preview"
            className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold hover:bg-iidrc-gold hover:text-iidrc-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Dossier Body */}
        <div className="space-y-5 p-6 text-sm text-iidrc-navy">
          {/* Claimant vs Respondent */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-4 sm:grid-cols-2">
            <div>
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/65">
                <User className="h-3.5 w-3.5 text-iidrc-gold" />
                Claimant Details
              </span>
              <p className="mt-1 font-bold">{caseItem.claimant_name}</p>
              <p className="text-xs text-iidrc-navy/75">
                {caseItem.claimant_email}
              </p>
              {caseItem.claimant_phone && (
                <p className="tabular-nums text-xs text-iidrc-navy/75">
                  {caseItem.claimant_phone}
                </p>
              )}
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/65">
                <User className="h-3.5 w-3.5 text-iidrc-gold" />
                Respondent Details
              </span>
              <p className="mt-1 font-bold">
                {caseItem.respondent_name || "Pending Notice"}
              </p>
              <p className="text-xs text-iidrc-navy/75">
                {caseItem.respondent_email || "—"}
              </p>
              {caseItem.respondent_phone && (
                <p className="tabular-nums text-xs text-iidrc-navy/75">
                  {caseItem.respondent_phone}
                </p>
              )}
            </div>
          </div>

          {/* Claim Value & Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-iidrc-gold/40 bg-iidrc-ivory px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-wider text-iidrc-navy/70">
              Disputed Claim Value
            </span>
            <span className="tabular-nums inline-flex items-center gap-1 font-serif text-lg font-bold text-iidrc-navy">
              {caseItem.claim_amount !== null &&
              caseItem.claim_amount !== undefined ? (
                <>
                  <IndianRupee className="h-4 w-4 text-iidrc-gold" />
                  {caseItem.claim_amount.toLocaleString("en-IN")}
                </>
              ) : (
                "Non-Monetary / Unspecified"
              )}
            </span>
          </div>

          {caseItem.summary && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Dispute Summary
              </span>
              <p className="mt-1.5 whitespace-pre-wrap rounded-xl border border-iidrc-navy/15 bg-iidrc-navy/[0.03] p-3.5 text-xs leading-relaxed text-iidrc-navy/90">
                {caseItem.summary}
              </p>
            </div>
          )}

          {/* Active Managers */}
          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              <Users className="h-3.5 w-3.5 text-iidrc-gold" />
              Active Case Managers ({caseItem.active_managers.length})
            </span>

            {caseItem.active_managers.length === 0 ? (
              <p className="mt-1.5 text-xs text-iidrc-navy/65">
                No Case Managers currently assigned.
              </p>
            ) : (
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {caseItem.active_managers.map((mgr) => (
                  <div
                    key={mgr.manager_id}
                    className="rounded-lg border border-iidrc-gold/40 bg-iidrc-navy/[0.03] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-iidrc-navy px-1.5 py-0.5 font-mono text-[10px] font-bold text-iidrc-gold">
                        {mgr.user_id}
                      </span>
                      <span className="font-bold text-iidrc-navy/70">
                        {mgr.assignment_role}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-iidrc-navy">
                      {mgr.full_name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manager Assignment Audit Snapshot */}
          <div>
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              <History className="h-3.5 w-3.5 text-iidrc-gold" />
              Assignment Audit Trail
            </span>

            {loadingHistory ? (
              <div className="mt-2 flex items-center gap-2 text-xs text-iidrc-navy/65">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Loading assignment log...</span>
              </div>
            ) : history.length === 0 ? (
              <p className="mt-1.5 text-xs text-iidrc-navy/65">
                No assignment events recorded yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 rounded-xl border border-iidrc-navy/10 bg-iidrc-navy/[0.03] p-3 text-xs">
                {history.slice(-4).map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-iidrc-navy px-1.5 py-0.5 font-mono text-[10px] font-bold text-iidrc-gold">
                      {h.action}
                    </span>
                    <span className="font-bold">
                      {h.manager_name} ({h.manager_user_code})
                    </span>
                    <span className="text-iidrc-navy/65">
                      • {h.assignment_role} by{" "}
                      {h.performed_by_user_code || "SYSTEM"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-iidrc-gold/40 bg-iidrc-navy/[0.03] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-2 text-xs font-bold text-iidrc-navy"
          >
            Close
          </button>

          <Link
            href={`/dashboard/cases/${caseItem.id}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy shadow-sm"
          >
            <span>Open Full Case Workspace</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}