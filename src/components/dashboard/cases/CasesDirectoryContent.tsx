"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  AssignCaseManagerPayload,
  CaseCategory,
  CaseManagerRoleType,
  CaseOut,
  CaseStatus,
  CaseUpdatePayload,
  UserOut,
} from "@/types/api";
import {
  CASE_CATEGORY_OPTIONS,
  CASE_STATUS_TABS,
  exportCasesToCsv,
  formatCaseStatusLabel,
} from "./caseHelpers";
import { CasesTable } from "./CasesTable";
import { CasesBulkActionBar } from "./CasesBulkActionBar";
import { CaseQuickViewModal } from "./CaseQuickViewModal";
import { CaseCreateModal } from "./CaseCreateModal";

export function CasesDirectoryContent() {
  const { hasPermission } = useAuth();
  const canCreateCase = hasPermission("cases:create");
  const canManageCase = hasPermission("cases:manage");
  const canAssignManagers = hasPermission("cases:assign_manager");
  const canReadUsers = hasPermission("users:read");

  const [cases, setCases] = useState<CaseOut[]>([]);
  const [staffUsers, setStaffUsers] = useState<UserOut[]>([]);
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<CaseCategory | "ALL">(
    "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  // Multi-Select & Bulk Action State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Modals
  const [quickViewCase, setQuickViewCase] = useState<CaseOut | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4500);
  };

  const loadCases = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query =
        statusFilter !== "ALL" ? `?status_filter=${statusFilter}` : "";
      const [casesData, usersData] = await Promise.all([
        apiFetch<CaseOut[]>(`/cases${query}`),
        canReadUsers
          ? apiFetch<UserOut[]>("/users").catch(() => [])
          : Promise.resolve([]),
      ]);
      setCases(casesData);
      setStaffUsers(usersData.filter((u) => u.status === "ACTIVE"));
      setSelectedIds(new Set());
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to load ODR cases."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, canReadUsers]);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((c) => {
      if (categoryFilter !== "ALL" && c.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const managerMatch = c.active_managers.some(
        (m) =>
          m.user_id.toLowerCase().includes(q) ||
          m.full_name.toLowerCase().includes(q)
      );
      return (
        c.case_number.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.claimant_name.toLowerCase().includes(q) ||
        (c.respondent_name && c.respondent_name.toLowerCase().includes(q)) ||
        managerMatch
      );
    });
  }, [cases, categoryFilter, searchQuery]);

  const handleToggleSelectOne = (caseId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(caseId)) {
        next.delete(caseId);
      } else {
        next.add(caseId);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allVisibleSelected =
      filteredCases.length > 0 &&
      filteredCases.every((c) => selectedIds.has(c.id));
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredCases.map((c) => c.id)));
    }
  };

  const handleBulkStageUpdate = async (newStatus: CaseStatus) => {
    const targetIds = Array.from(selectedIds);
    if (targetIds.length === 0) return;

    setBulkProcessing(true);
    setError("");
    try {
      const results = await Promise.allSettled(
        targetIds.map((id) =>
          apiFetch<CaseOut>(`/cases/${id}`, {
            method: "PATCH",
            body: JSON.stringify({
              status: newStatus,
            } satisfies CaseUpdatePayload),
          })
        )
      );

      const updatedMap = new Map<string, CaseOut>();
      results.forEach((res) => {
        if (res.status === "fulfilled") {
          updatedMap.set(res.value.id, res.value);
        }
      });

      setCases((prev) =>
        prev.map((item) => updatedMap.get(item.id) || item)
      );
      setSelectedIds(new Set());
      triggerToast(
        `Updated ${updatedMap.size} case(s) to ${formatCaseStatusLabel(
          newStatus
        )}.`
      );
    } catch {
      setError("One or more bulk stage updates failed.");
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleBulkAssignManager = async (
    managerId: string,
    role: CaseManagerRoleType
  ) => {
    const targetIds = Array.from(selectedIds);
    if (targetIds.length === 0) return;

    setBulkProcessing(true);
    setError("");
    try {
      const results = await Promise.allSettled(
        targetIds.map((id) =>
          apiFetch<CaseOut>(`/cases/${id}/managers`, {
            method: "POST",
            body: JSON.stringify({
              manager_id: managerId,
              assignment_role: role,
              reason: "Batch case manager assignment from docket table",
            } satisfies AssignCaseManagerPayload),
          })
        )
      );

      const updatedMap = new Map<string, CaseOut>();
      results.forEach((res) => {
        if (res.status === "fulfilled") {
          updatedMap.set(res.value.id, res.value);
        }
      });

      setCases((prev) =>
        prev.map((item) => updatedMap.get(item.id) || item)
      );
      setSelectedIds(new Set());
      triggerToast(
        `Assigned manager (${role}) across ${updatedMap.size} case(s).`
      );
    } catch {
      setError("One or more bulk manager assignments failed.");
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleExportAllVisibleCsv = () => {
    exportCasesToCsv(
      filteredCases,
      `iidrc-cases-${statusFilter.toLowerCase()}`
    );
    triggerToast(`Exported ${filteredCases.length} case(s) to CSV.`);
  };

  const handleExportSelectedCsv = () => {
    const selectedCases = filteredCases.filter((c) => selectedIds.has(c.id));
    exportCasesToCsv(selectedCases, "iidrc-cases-selected");
    triggerToast(`Exported ${selectedCases.length} selected case(s) to CSV.`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Row 1: Page Title + Primary Action Buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
            Registry &amp; Docket
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
            Active ODR Cases &amp; Manager Assignments
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            disabled={loading || filteredCases.length === 0}
            onClick={handleExportAllVisibleCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-2.5 text-xs font-bold text-iidrc-gold shadow-xs transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filteredCases.length})</span>
          </button>

          {canCreateCase && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-iidrc-gold px-4 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" />
              <span>New Case</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Search + Category Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-iidrc-navy/50" />
          <input
            type="text"
            placeholder="Search by Case ID (IIDRC-2026), title, party, or Case Manager..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory py-2 pl-10 pr-4 text-sm text-iidrc-navy placeholder:text-iidrc-navy/45 focus:border-iidrc-gold focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Filter by dispute category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as CaseCategory | "ALL")
            }
            className="w-full rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory px-3.5 py-2 text-xs font-bold text-iidrc-navy focus:border-iidrc-gold focus:outline-none sm:w-52"
          >
            <option value="ALL">All Categories</option>
            {CASE_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {!loading && (
            <span className="tabular-nums hidden shrink-0 text-xs font-bold uppercase tracking-wider text-iidrc-navy/65 md:inline">
              {filteredCases.length} Case{filteredCases.length === 1 ? "" : "s"}
            </span>
          )}
        </div>
      </div>

      {/* Row 3: Procedural Stage Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CASE_STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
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

      {/* Toast Banner */}
      {toastMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold shadow-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bulk Action Bar */}
      <CasesBulkActionBar
        selectedCount={selectedIds.size}
        staffUsers={staffUsers}
        canManageCase={canManageCase}
        canAssignManagers={canAssignManagers}
        isProcessing={bulkProcessing}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkStageUpdate={handleBulkStageUpdate}
        onBulkAssignManager={handleBulkAssignManager}
        onExportSelectedCsv={handleExportSelectedCsv}
      />

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabular Cases Docket */}
      {loading ? (
        <div className="flex h-52 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
          <Loader2 className="h-6 w-6 animate-spin text-iidrc-navy" />
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory p-12 text-center">
          <p className="font-serif text-lg font-bold text-iidrc-navy">
            No matching cases found
          </p>
          <p className="mt-1 text-sm text-iidrc-navy/70">
            Convert a qualified lead from the Leads Pipeline or register a new
            case directly.
          </p>
        </div>
      ) : (
        <CasesTable
          cases={filteredCases}
          selectedIds={selectedIds}
          onToggleSelectOne={handleToggleSelectOne}
          onToggleSelectAll={handleToggleSelectAll}
          onQuickView={setQuickViewCase}
        />
      )}

      {/* Quick View Modal */}
      <CaseQuickViewModal
        caseItem={quickViewCase}
        onClose={() => setQuickViewCase(null)}
      />

      {/* Direct Create Case Modal */}
      <CaseCreateModal
        isOpen={createOpen}
        staffUsers={staffUsers}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          setCases((prev) => [created, ...prev]);
          triggerToast(`Registered case ${created.case_number}.`);
        }}
      />
    </div>
  );
}