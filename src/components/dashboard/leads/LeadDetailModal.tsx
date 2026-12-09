"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Clock,
  FileText,
  SlidersHorizontal,
  Briefcase,
  ArrowUpRight,
  Tag,
} from "lucide-react";
import type { LeadOut, UserOut } from "@/types/api";
import { getLeadStatusBadgeClass } from "./LeadHelpers";

interface LeadDetailModalProps {
  lead: LeadOut | null;
  staffUsers: UserOut[];
  canUpdateLead: boolean;
  canConvertLead: boolean;
  onClose: () => void;
  onOpenTriage: (lead: LeadOut) => void;
  onOpenConvert: (lead: LeadOut) => void;
}

export function LeadDetailModal({
  lead,
  staffUsers,
  canUpdateLead,
  canConvertLead,
  onClose,
  onOpenTriage,
  onOpenConvert,
}: LeadDetailModalProps) {
  if (!lead) return null;

  const isConverted = lead.status === "CONVERTED";
  const assignedStaff = lead.assigned_to_id
    ? staffUsers.find((u) => u.id === lead.assigned_to_id)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        {/* Top Midnight Navy Header */}
        <div className="flex items-start justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-5 text-iidrc-ivory">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded bg-iidrc-gold px-2.5 py-0.5 font-mono text-xs font-bold text-iidrc-navy">
                {lead.lead_code}
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getLeadStatusBadgeClass(
                  lead.status
                )}`}
              >
                {lead.status}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-xl font-bold text-iidrc-ivory sm:text-2xl">
              {lead.full_name}
            </h2>
            <p className="mt-0.5 text-xs text-iidrc-ivory/75">
              Submitted on{" "}
              {new Date(lead.created_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead details"
            className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Full Dossier Body */}
        <div className="space-y-5 p-6 text-sm text-iidrc-navy">
          {/* Contact & Topic Grid */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-4 sm:grid-cols-2">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <User className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Full Name:
                </span>
                <span className="font-semibold">{lead.full_name}</span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Phone className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Mobile:
                </span>
                <a
                  href={`tel:+91${lead.phone}`}
                  className="tabular-nums font-semibold underline decoration-iidrc-gold"
                >
                  +91 {lead.phone}
                </a>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Mail className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Email:
                </span>
                <a
                  href={`mailto:${lead.email}`}
                  className="font-semibold underline decoration-iidrc-gold"
                >
                  {lead.email}
                </a>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <Tag className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Inquiry Path:
                </span>
                <span className="font-semibold">
                  {lead.dispute_path || "General Inquiry"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Clock className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Last Updated:
                </span>
                <span>
                  {new Date(lead.updated_at).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <User className="h-3.5 w-3.5 text-iidrc-gold" />
                <span className="font-bold uppercase tracking-wider text-iidrc-navy/65">
                  Coordinator:
                </span>
                <span className="font-semibold">
                  {assignedStaff
                    ? `${assignedStaff.user_id} (${assignedStaff.full_name})`
                    : "Unassigned"}
                </span>
              </div>
            </div>
          </div>

          {/* Complete Address Block */}
          <div className="rounded-xl border border-iidrc-gold/40 bg-iidrc-ivory p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              <MapPin className="h-4 w-4 text-iidrc-gold" />
              <span>Claimant Address &amp; Jurisdiction</span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
              <div>
                <span className="block text-iidrc-navy/60">State / UT</span>
                <span className="font-bold">{lead.state}</span>
              </div>
              <div>
                <span className="block text-iidrc-navy/60">Pincode</span>
                <span className="tabular-nums font-bold">{lead.pincode}</span>
              </div>
              <div>
                <span className="block text-iidrc-navy/60">Nearest Landmark</span>
                <span className="font-bold">{lead.landmark || "—"}</span>
              </div>
            </div>
          </div>

          {/* Full Inquiry Message */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              Full Dispute Description / Message
            </span>
            <div className="mt-2 whitespace-pre-wrap rounded-xl border border-iidrc-navy/15 bg-iidrc-navy/[0.03] p-4 text-sm leading-relaxed text-iidrc-navy">
              {lead.message}
            </div>
          </div>

          {/* Coordinator Internal Notes */}
          {lead.internal_notes && (
            <div className="rounded-xl border border-iidrc-gold/50 bg-iidrc-gold/10 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                <FileText className="h-3.5 w-3.5 text-iidrc-gold" />
                <span>Secretariat Internal Notes</span>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-iidrc-navy/90">
                {lead.internal_notes}
              </p>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-iidrc-gold/40 bg-iidrc-navy/[0.03] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-2 text-xs font-bold text-iidrc-navy"
          >
            Close
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {canUpdateLead && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTriage(lead);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-iidrc-navy bg-iidrc-ivory px-4 py-2 text-xs font-bold text-iidrc-navy transition-colors hover:bg-iidrc-navy hover:text-iidrc-ivory"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-iidrc-gold" />
                <span>Edit Triage &amp; Notes</span>
              </button>
            )}

            {isConverted && lead.converted_case_id ? (
              <Link
                href={`/dashboard/cases/${lead.converted_case_id}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-navy px-4 py-2 text-xs font-bold text-iidrc-gold"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Open Converted Case</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              canConvertLead && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenConvert(lead);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-4 py-2 text-xs font-bold text-iidrc-navy shadow-sm"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Convert to Case</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}