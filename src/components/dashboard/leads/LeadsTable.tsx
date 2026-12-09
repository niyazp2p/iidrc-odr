"use client";

import React from "react";
import Link from "next/link";
import {
  Eye,
  SlidersHorizontal,
  Briefcase,
  ArrowUpRight,
  Phone,
  MapPin,
} from "lucide-react";
import type { LeadOut, UserOut } from "@/types/api";
import { getLeadStatusBadgeClass } from "./LeadHelpers";

interface LeadsTableProps {
  leads: LeadOut[];
  staffUsers: UserOut[];
  selectedIds: Set<string>;
  canUpdateLead: boolean;
  canConvertLead: boolean;
  onToggleSelectOne: (leadId: string) => void;
  onToggleSelectAll: () => void;
  onViewLead: (lead: LeadOut) => void;
  onTriageLead: (lead: LeadOut) => void;
  onConvertLead: (lead: LeadOut) => void;
}

export function LeadsTable({
  leads,
  staffUsers,
  selectedIds,
  canUpdateLead,
  canConvertLead,
  onToggleSelectOne,
  onToggleSelectAll,
  onViewLead,
  onTriageLead,
  onConvertLead,
}: LeadsTableProps) {
  const allSelected =
    leads.length > 0 && leads.every((lead) => selectedIds.has(lead.id));

  const resolveAssigneeCode = (assignedId: string | null) => {
    if (!assignedId) return null;
    return staffUsers.find((u) => u.id === assignedId)?.user_id || "Assigned";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.14em] text-iidrc-gold">
              <th className="w-11 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Select all visible leads"
                  className="h-4 w-4 cursor-pointer rounded border-iidrc-gold accent-iidrc-gold"
                />
              </th>
              <th className="px-4 py-3.5">Lead ID</th>
              <th className="px-4 py-3.5">Claimant &amp; Contact</th>
              <th className="px-4 py-3.5">Jurisdiction</th>
              <th className="px-4 py-3.5">Dispute Path</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Received</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-iidrc-navy/10 text-sm">
            {leads.map((lead) => {
              const isSelected = selectedIds.has(lead.id);
              const isConverted = lead.status === "CONVERTED";
              const assigneeCode = resolveAssigneeCode(lead.assigned_to_id);

              return (
                <tr
                  key={lead.id}
                  className={`transition-colors ${
                    isSelected
                      ? "bg-iidrc-gold/15"
                      : "hover:bg-iidrc-navy/[0.03]"
                  }`}
                >
                  {/* 0. Selection Checkbox */}
                  <td className="px-4 py-3.5 align-top">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelectOne(lead.id)}
                      aria-label={`Select lead ${lead.lead_code}`}
                      className="mt-1 h-4 w-4 cursor-pointer rounded border-iidrc-navy/40 accent-iidrc-gold"
                    />
                  </td>

                  {/* 1. Lead Code */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <span className="inline-block rounded bg-iidrc-navy px-2.5 py-1 font-mono text-xs font-bold text-iidrc-gold">
                      {lead.lead_code}
                    </span>
                    {assigneeCode && (
                      <span className="mt-1 block font-mono text-[10px] font-semibold text-iidrc-navy/65">
                        Owner: {assigneeCode}
                      </span>
                    )}
                  </td>

                  {/* 2. Claimant & Contact */}
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-bold text-iidrc-navy">
                      {lead.full_name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-iidrc-navy/75">
                      <Phone className="h-3 w-3 text-iidrc-gold" />
                      <span className="tabular-nums">+91 {lead.phone}</span>
                    </div>
                    <div className="truncate text-xs text-iidrc-navy/65">
                      {lead.email}
                    </div>
                  </td>

                  {/* 3. State & Pincode */}
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex items-center gap-1 font-medium text-iidrc-navy">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-iidrc-gold" />
                      <span>{lead.state}</span>
                    </div>
                    <div className="tabular-nums pl-4.5 text-xs text-iidrc-navy/65">
                      PIN: {lead.pincode}
                    </div>
                  </td>

                  {/* 4. Topic / Path + Short Snippet */}
                  <td className="max-w-[220px] px-4 py-3.5 align-top">
                    <span className="inline-block rounded border border-iidrc-navy/15 bg-iidrc-navy/[0.04] px-2 py-0.5 text-xs font-semibold text-iidrc-navy">
                      {lead.dispute_path || "General Inquiry"}
                    </span>
                    <p className="mt-1 line-clamp-1 text-xs text-iidrc-navy/70">
                      {lead.message}
                    </p>
                  </td>

                  {/* 5. Pipeline Status */}
                  <td className="whitespace-nowrap px-4 py-3.5 align-top">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getLeadStatusBadgeClass(
                        lead.status
                      )}`}
                    >
                      {lead.status}
                    </span>
                  </td>

                  {/* 6. Created Timestamp */}
                  <td className="tabular-nums whitespace-nowrap px-4 py-3.5 align-top text-xs text-iidrc-navy/75">
                    {new Date(lead.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  {/* 7. Action Buttons */}
                  <td className="whitespace-nowrap px-4 py-3.5 text-right align-top">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onViewLead(lead)}
                        title="View full lead details"
                        className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold/60 bg-iidrc-navy px-2.5 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>

                      {canUpdateLead && (
                        <button
                          type="button"
                          onClick={() => onTriageLead(lead)}
                          title="Triage status & notes"
                          className="inline-flex items-center gap-1 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-2.5 py-1.5 text-xs font-bold text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5 text-iidrc-gold" />
                          <span>Edit</span>
                        </button>
                      )}

                      {isConverted && lead.converted_case_id ? (
                        <Link
                          href={`/dashboard/cases/${lead.converted_case_id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold bg-iidrc-gold/20 px-2.5 py-1.5 text-xs font-bold text-iidrc-navy transition-colors hover:bg-iidrc-gold"
                        >
                          <span>Case</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        canConvertLead && (
                          <button
                            type="button"
                            onClick={() => onConvertLead(lead)}
                            title="Convert lead to active case"
                            className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-2.5 py-1.5 text-xs font-bold text-iidrc-navy shadow-xs transition-transform hover:-translate-y-0.5"
                          >
                            <Briefcase className="h-3.5 w-3.5" />
                            <span>Convert</span>
                          </button>
                        )
                      )}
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