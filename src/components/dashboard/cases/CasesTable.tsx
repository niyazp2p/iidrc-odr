"use client";

import React from "react";
import Link from "next/link";
import {
  Eye,
  ArrowUpRight,
  IndianRupee,
  UserCheck,
  Users,
} from "lucide-react";
import type { CaseOut } from "@/types/api";
import {
  formatCaseCategoryLabel,
  formatCaseStatusLabel,
  getCaseStatusBadgeClass,
} from "./caseHelpers";

interface CasesTableProps {
  cases: CaseOut[];
  selectedIds: Set<string>;
  onToggleSelectOne: (caseId: string) => void;
  onToggleSelectAll: () => void;
  onQuickView: (caseItem: CaseOut) => void;
}

export function CasesTable({
  cases,
  selectedIds,
  onToggleSelectOne,
  onToggleSelectAll,
  onQuickView,
}: CasesTableProps) {
  const allSelected =
    cases.length > 0 && cases.every((c) => selectedIds.has(c.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.12em] text-iidrc-gold">
              <th className="w-10 px-3.5 py-3.5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select all visible cases"
                  className="h-4 w-4 cursor-pointer rounded border-iidrc-gold accent-iidrc-gold"
                />
              </th>
              <th className="px-3.5 py-3.5">Case &amp; Category</th>
              <th className="px-3.5 py-3.5">Matter &amp; Parties</th>
              <th className="px-3.5 py-3.5">Claim Value</th>
              <th className="px-3.5 py-3.5">Assigned Manager</th>
              <th className="px-3.5 py-3.5">Stage</th>
              <th className="px-3.5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-iidrc-navy/10 text-sm">
            {cases.map((c) => {
              const isSelected = selectedIds.has(c.id);
              const primaryMgr = c.active_managers.find(
                (m) => m.assignment_role === "PRIMARY"
              );
              const coMgrCount = c.active_managers.filter(
                (m) => m.assignment_role === "CO_MANAGER"
              ).length;

              return (
                <tr
                  key={c.id}
                  className={`transition-colors ${
                    isSelected
                      ? "bg-iidrc-gold/15"
                      : "hover:bg-iidrc-navy/[0.03]"
                  }`}
                >
                  {/* 0. Checkbox */}
                  <td className="px-3.5 py-4 align-top">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelectOne(c.id)}
                      aria-label={`Select case ${c.case_number}`}
                      className="mt-1 h-4 w-4 cursor-pointer rounded border-iidrc-navy/40 accent-iidrc-gold"
                    />
                  </td>

                  {/* 1. Case Number + Category Badge */}
                  <td className="whitespace-nowrap px-3.5 py-4 align-top">
                    <span className="inline-block rounded bg-iidrc-navy px-2.5 py-1 font-mono text-xs font-bold text-iidrc-gold">
                      {c.case_number}
                    </span>
                    <div className="mt-1.5">
                      <span className="inline-block rounded border border-iidrc-navy/15 bg-iidrc-navy/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-iidrc-navy">
                        {formatCaseCategoryLabel(c.category)}
                      </span>
                    </div>
                    {c.origin_lead_id && (
                      <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-iidrc-navy/55">
                        From Lead
                      </span>
                    )}
                  </td>

                  {/* 2. Matter & Parties */}
                  <td className="max-w-[260px] px-3.5 py-4 align-top">
                    <Link
                      href={`/dashboard/cases/${c.id}`}
                      className="line-clamp-1 font-serif font-bold text-iidrc-navy transition-colors hover:text-iidrc-gold"
                      title={c.title}
                    >
                      {c.title}
                    </Link>
                    <div className="mt-1 truncate text-xs text-iidrc-navy/85">
                      <span className="font-semibold text-iidrc-navy">
                        Claimant:
                      </span>{" "}
                      {c.claimant_name}
                    </div>
                    <div className="truncate text-xs text-iidrc-navy/65">
                      <span className="font-semibold text-iidrc-navy/80">
                        Respondent:
                      </span>{" "}
                      {c.respondent_name || "Pending Notice"}
                    </div>
                  </td>

                  {/* 3. Claim Value */}
                  <td className="tabular-nums whitespace-nowrap px-3.5 py-4 align-top text-xs font-bold text-iidrc-navy">
                    {c.claim_amount !== null && c.claim_amount !== undefined ? (
                      <span className="inline-flex items-center gap-0.5">
                        <IndianRupee className="h-3 w-3 text-iidrc-gold" />
                        {c.claim_amount.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <span className="font-normal text-iidrc-navy/50">—</span>
                    )}
                  </td>

                  {/* 4. Assigned Manager */}
                  <td className="whitespace-nowrap px-3.5 py-4 align-top">
                    {primaryMgr ? (
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                          <UserCheck className="h-3 w-3" />
                          {primaryMgr.user_id}
                        </span>
                        <span className="mt-1 block text-xs font-medium text-iidrc-navy/80">
                          {primaryMgr.full_name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs italic text-iidrc-navy/55">
                        Unassigned
                      </span>
                    )}

                    {coMgrCount > 0 && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded border border-iidrc-gold/50 bg-iidrc-gold/15 px-2 py-0.5 text-[10px] font-bold text-iidrc-navy">
                        <Users className="h-2.5 w-2.5 text-iidrc-gold" />+
                        {coMgrCount} Co-Mgr
                      </span>
                    )}
                  </td>

                  {/* 5. Procedural Stage + Date */}
                  <td className="whitespace-nowrap px-3.5 py-4 align-top">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCaseStatusBadgeClass(
                        c.status
                      )}`}
                    >
                      {formatCaseStatusLabel(c.status)}
                    </span>
                    <span className="tabular-nums mt-1.5 block text-[11px] text-iidrc-navy/60">
                      {new Date(c.updated_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </td>

                  {/* 6. Action Buttons (Always Fully Visible) */}
                  <td className="whitespace-nowrap px-3.5 py-4 text-right align-top">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickView(c)}
                        title="Preview full case dossier & manager history"
                        className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold/60 bg-iidrc-navy px-2.5 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>

                      <Link
                        href={`/dashboard/cases/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-2.5 py-1.5 text-xs font-bold text-iidrc-navy shadow-xs transition-transform hover:-translate-y-0.5"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}