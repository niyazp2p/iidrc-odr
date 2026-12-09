"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Loader2,
  AlertCircle,
  Download,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  LeadOut,
  LeadStatus,
  LeadUpdatePayload,
  UserOut,
} from "@/types/api";
import { exportLeadsToCsv, LEAD_STATUS_TABS } from "./LeadHelpers";
import { LeadsTable } from "./LeadsTable";
import { LeadsBulkActionBar } from "./LeadsBulkActionBar";
import { LeadDetailModal } from "./LeadDetailModal";
import { LeadTriageDrawer } from "./LeadTriageDrawer";
import { LeadConvertModal } from "./ConvertLeadModal";

export function LeadsPipelineContent() {
  const { hasPermission } = useAuth();
  const canUpdateLead = hasPermission("leads:update");
  const canConvertLead = hasPermission("leads:convert");
  const canReadUsers = hasPermission("users:read");

  const [leads, setLeads] = useState<LeadOut[]>([]);
  const [staffUsers, setStaffUsers] = useState<UserOut[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  // Multi-Select & Bulk Operations State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Active Modal / Drawer Targets
  const [viewingLead, setViewingLead] = useState<LeadOut | null>(null);
  const [triageLead, setTriageLead] = useState<LeadOut | null>(null);
  const [convertLead, setConvertLead] = useState<LeadOut | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4500);
  };

  const fetchLeadsAndStaff = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const query =
        statusFilter !== "ALL" ? `?status_filter=${statusFilter}` : "";
      const [leadsRes, usersRes] = await Promise.all([
        apiFetch<LeadOut[]>(`/leads${query}`),
        canReadUsers
          ? apiFetch<UserOut[]>("/users").catch(() => [])
          : Promise.resolve([]),
      ]);
      setLeads(leadsRes);
      setStaffUsers(usersRes.filter((u) => u.status === "ACTIVE"));
      setSelectedIds(new Set());
    } catch (err) {
      setPageError(
        err instanceof ApiError ? err.detail : "Failed to load leads pipeline."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, canReadUsers]);

  useEffect(() => {
    fetchLeadsAndStaff();
  }, [fetchLeadsAndStaff]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.lead_code.toLowerCase().includes(q) ||
        l.full_name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.state.toLowerCase().includes(q) ||
        l.pincode.includes(q)
    );
  }, [leads, searchQuery]);

  const handleToggleSelectOne = (leadId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(leadId)) {
        next.delete(leadId);
      } else {
        next.add(leadId);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allVisibleSelected =
      filteredLeads.length > 0 &&
      filteredLeads.every((l) => selectedIds.has(l.id));

    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map((l) => l.id)));
    }
  };

  const handleBulkStatusUpdate = async (newStatus: LeadStatus) => {
    const targets = leads.filter(
      (l) => selectedIds.has(l.id) && l.status !== "CONVERTED"
    );
    const skippedConverted = selectedIds.size - targets.length;

    if (targets.length === 0) {
      triggerToast(
        "Already-converted leads cannot have their status reverted."
      );
      return;
    }

    setBulkProcessing(true);
    setPageError("");
    try {
      const results = await Promise.allSettled(
        targets.map((lead) =>
          apiFetch<LeadOut>(`/leads/${lead.id}`, {
            method: "PATCH",
            body: JSON.stringify({ status: newStatus } satisfies LeadUpdatePayload),
          })
        )
      );

      const updatedMap = new Map<string, LeadOut>();
      results.forEach((res) => {
        if (res.status === "fulfilled") {
          updatedMap.set(res.value.id, res.value);
        }
      });

      setLeads((prev) =>
        prev.map((item) => updatedMap.get(item.id) || item)
      );
      setSelectedIds(new Set());

      const skippedNote =
        skippedConverted > 0
          ? ` (${skippedConverted} converted lead skipped)`
          : "";
      triggerToast(
        `Updated ${updatedMap.size} lead(s) to ${newStatus}${skippedNote}.`
      );
    } catch {
      setPageError("One or more bulk status updates failed.");
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkAssignCoordinator = async (assigneeId: string | null) => {
    const targetIds = Array.from(selectedIds);
    if (targetIds.length === 0) return;

    setBulkProcessing(true);
    setPageError("");
    try {
      const results = await Promise.allSettled(
        targetIds.map((id) =>
          apiFetch<LeadOut>(`/leads/${id}`, {
            method: "PATCH",
            body: JSON.stringify({
              assigned_to_id: assigneeId,
            } satisfies LeadUpdatePayload),
          })
        )
      );

      const updatedMap = new Map<string, LeadOut>();
      results.forEach((res) => {
        if (res.status === "fulfilled") {
          updatedMap.set(res.value.id, res.value);
        }
      });

      setLeads((prev) =>
        prev.map((item) => updatedMap.get(item.id) || item)
      );
      setSelectedIds(new Set());
      triggerToast(
        assigneeId
          ? `Assigned coordinator across ${updatedMap.size} lead(s).`
          : `Cleared coordinator assignment on ${updatedMap.size} lead(s).`
      );
    } catch {
      setPageError("One or more bulk assignments failed.");
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleExportAllVisibleCsv = () => {
    exportLeadsToCsv(
      filteredLeads,
      staffUsers,
      `iidrc-leads-${statusFilter.toLowerCase()}`
    );
    triggerToast(`Exported ${filteredLeads.length} lead(s) to CSV.`);
  };

  const handleExportSelectedCsv = () => {
    const selectedLeads = filteredLeads.filter((l) => selectedIds.has(l.id));
    exportLeadsToCsv(selectedLeads, staffUsers, "iidrc-leads-selected");
    triggerToast(`Exported ${selectedLeads.length} selected lead(s) to CSV.`);
  };

  const handleLeadUpdated = (updated: LeadOut) => {
    setLeads((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header, Search & Export CSV Toolbar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
            Secretariat Intake Desk
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
            Leads Triage &amp; Case Conversion
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-iidrc-navy/50" />
            <input
              type="text"
              placeholder="Search LD-2026, name, state, pincode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory py-2.5 pl-10 pr-4 text-sm text-iidrc-navy placeholder:text-iidrc-navy/45 focus:border-iidrc-gold focus:outline-none focus:ring-2 focus:ring-iidrc-gold/30"
            />
          </div>

          <button
            type="button"
            disabled={loading || filteredLeads.length === 0}
            onClick={handleExportAllVisibleCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-2.5 text-xs font-bold text-iidrc-gold shadow-xs transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filteredLeads.length})</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs + Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LEAD_STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                  active
                    ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold shadow-sm"
                    : "border-iidrc-navy/15 bg-iidrc-ivory text-iidrc-navy/75 hover:border-iidrc-gold"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {!loading && (
          <span className="tabular-nums text-xs font-bold uppercase tracking-wider text-iidrc-navy/65">
            Showing {filteredLeads.length} Lead
            {filteredLeads.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold shadow-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bulk Action Bar (Appears Automatically When Rows Are Checked) */}
      <LeadsBulkActionBar
        selectedCount={selectedIds.size}
        staffUsers={staffUsers}
        canUpdateLead={canUpdateLead}
        isProcessing={bulkProcessing}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkStatusUpdate={handleBulkStatusUpdate}
        onBulkAssignCoordinator={handleBulkAssignCoordinator}
        onExportSelectedCsv={handleExportSelectedCsv}
      />

      {pageError && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{pageError}</span>
        </div>
      )}

      {/* Tabular Leads View */}
      {loading ? (
        <div className="flex h-52 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
          <Loader2 className="h-6 w-6 animate-spin text-iidrc-navy" />
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory p-12 text-center">
          <p className="font-serif text-lg font-bold text-iidrc-navy">
            No matching inquiries found
          </p>
          <p className="mt-1 text-sm text-iidrc-navy/70">
            Adjust your status filter or search query to inspect other
            secretariat leads.
          </p>
        </div>
      ) : (
        <LeadsTable
          leads={filteredLeads}
          staffUsers={staffUsers}
          selectedIds={selectedIds}
          canUpdateLead={canUpdateLead}
          canConvertLead={canConvertLead}
          onToggleSelectOne={handleToggleSelectOne}
          onToggleSelectAll={handleToggleSelectAll}
          onViewLead={setViewingLead}
          onTriageLead={setTriageLead}
          onConvertLead={setConvertLead}
        />
      )}

      {/* Full Lead Dossier Modal */}
      <LeadDetailModal
        lead={viewingLead}
        staffUsers={staffUsers}
        canUpdateLead={canUpdateLead}
        canConvertLead={canConvertLead}
        onClose={() => setViewingLead(null)}
        onOpenTriage={setTriageLead}
        onOpenConvert={setConvertLead}
      />

      {/* Slide-Over Triage Drawer */}
      <LeadTriageDrawer
        lead={triageLead}
        staffUsers={staffUsers}
        onClose={() => setTriageLead(null)}
        onUpdated={handleLeadUpdated}
      />

      {/* Atomic Convert-to-Case Modal */}
      <LeadConvertModal
        lead={convertLead}
        staffUsers={staffUsers}
        onClose={() => setConvertLead(null)}
        onConverted={fetchLeadsAndStaff}
      />
    </div>
  );
}