"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserPlus,
  UserMinus,
  History,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  AssignCaseManagerPayload,
  CaseManagerHistoryOut,
  CaseManagerRoleType,
  CaseOut,
  CaseStatus,
  CaseUpdatePayload,
  RemoveCaseManagerPayload,
  UserOut,
} from "@/types/api";

const CASE_STATUSES: CaseStatus[] = [
  "INTAKE",
  "NOTICE_ISSUED",
  "NEUTRAL_ASSIGNED",
  "HEARING_IN_PROGRESS",
  "AWARD_OR_SETTLEMENT",
  "CLOSED",
];

export function CaseDetailContent({ caseId }: { caseId: string }) {
  const { hasPermission } = useAuth();
  const canManageCase = hasPermission("cases:manage");
  const canAssignManagers = hasPermission("cases:assign_manager");
  const canReadUsers = hasPermission("users:read");

  const [caseData, setCaseData] = useState<CaseOut | null>(null);
  const [history, setHistory] = useState<CaseManagerHistoryOut[]>([]);
  const [staffUsers, setStaffUsers] = useState<UserOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Editable Case Dossier Fields
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<CaseStatus>("INTAKE");
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [respondentPhone, setRespondentPhone] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [summary, setSummary] = useState("");
  const [savingCase, setSavingCase] = useState(false);

  // Assign / Update Manager Form
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [assignmentRole, setAssignmentRole] =
    useState<CaseManagerRoleType>("CO_MANAGER");
  const [assignReason, setAssignReason] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Remove Manager Inline State
  const [removingManagerId, setRemovingManagerId] = useState<string | null>(
    null
  );
  const [removeReason, setRemoveReason] = useState("");
  const [removing, setRemoving] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [allCases, historyList, usersList] = await Promise.all([
        apiFetch<CaseOut[]>("/cases"),
        apiFetch<CaseManagerHistoryOut[]>(`/cases/${caseId}/managers/history`),
        canReadUsers
          ? apiFetch<UserOut[]>("/users").catch(() => [])
          : Promise.resolve([]),
      ]);

      const found = allCases.find((item) => item.id === caseId);
      if (!found) {
        setError("Case not found or you do not have access permissions.");
        setLoading(false);
        return;
      }

      setCaseData(found);
      setTitle(found.title);
      setStatus(found.status);
      setRespondentName(found.respondent_name || "");
      setRespondentEmail(found.respondent_email || "");
      setRespondentPhone(found.respondent_phone || "");
      setClaimAmount(
        found.claim_amount !== null ? String(found.claim_amount) : ""
      );
      setSummary(found.summary || "");
      setHistory(historyList);
      setStaffUsers(usersList.filter((u) => u.status === "ACTIVE"));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Unable to load case details."
      );
    } finally {
      setLoading(false);
    }
  }, [caseId, canReadUsers]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const handleCaseUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseData) return;
    setSavingCase(true);
    setError("");

    try {
      const payload: CaseUpdatePayload = {
        title: title.trim(),
        status,
        respondent_name: respondentName.trim() || undefined,
        respondent_email: respondentEmail.trim() || undefined,
        respondent_phone: respondentPhone.trim() || undefined,
        claim_amount: claimAmount ? Number(claimAmount) : undefined,
        summary: summary.trim() || undefined,
      };

      const updated = await apiFetch<CaseOut>(`/cases/${caseData.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setCaseData(updated);
      showNotice("Case dossier and stage updated.");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Could not save case changes."
      );
    } finally {
      setSavingCase(false);
    }
  };

  const handleAssignManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseData || !selectedManagerId) return;
    setAssigning(true);
    setError("");

    try {
      const payload: AssignCaseManagerPayload = {
        manager_id: selectedManagerId,
        assignment_role: assignmentRole,
        reason: assignReason.trim() || "Assigned to case workflow",
      };

      const updated = await apiFetch<CaseOut>(
        `/cases/${caseData.id}/managers`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      );
      setCaseData(updated);
      setSelectedManagerId("");
      setAssignReason("");

      const freshHistory = await apiFetch<CaseManagerHistoryOut[]>(
        `/cases/${caseData.id}/managers/history`
      );
      setHistory(freshHistory);
      showNotice("Case Manager roster and audit timeline updated.");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Failed to assign or update Case Manager."
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveManager = async (managerId: string) => {
    if (!caseData) return;
    setRemoving(true);
    setError("");

    try {
      const payload: RemoveCaseManagerPayload = {
        reason: removeReason.trim() || "Removed from case assignment",
      };

      const updated = await apiFetch<CaseOut>(
        `/cases/${caseData.id}/managers/${managerId}`,
        {
          method: "DELETE",
          body: JSON.stringify(payload),
        }
      );
      setCaseData(updated);
      setRemovingManagerId(null);
      setRemoveReason("");

      const freshHistory = await apiFetch<CaseManagerHistoryOut[]>(
        `/cases/${caseData.id}/managers/history`
      );
      setHistory(freshHistory);
      showNotice("Case Manager removed and logged to immutable history.");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to remove Case Manager."
      );
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-iidrc-navy" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-iidrc-gold bg-iidrc-navy p-8 text-iidrc-ivory">
        <p className="font-serif text-lg font-bold text-iidrc-gold">
          Case Unavailable
        </p>
        <p className="mt-2 text-sm">{error}</p>
        <Link
          href="/dashboard/cases"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-4 py-2 text-xs font-bold text-iidrc-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Cases</span>
        </Link>
      </div>
    );
  }

  const caseManagerCandidates = staffUsers.filter(
    (u) => u.role === "CASE_MANAGER"
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Back & Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard/cases"
          className="inline-flex items-center gap-2 rounded-full border border-iidrc-gold/55 bg-iidrc-ivory px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy hover:bg-iidrc-navy hover:text-iidrc-ivory"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-iidrc-gold" />
          <span>All Cases</span>
        </Link>

        {toast && (
          <div className="inline-flex items-center gap-2 rounded-lg border border-iidrc-gold bg-iidrc-navy px-4 py-2 text-xs font-bold text-iidrc-gold">
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {/* Case Hero Banner */}
      <div className="surface-navy rounded-2xl border border-iidrc-gold/60 bg-iidrc-navy p-6 text-iidrc-ivory shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded bg-iidrc-gold px-2.5 py-1 font-mono text-xs font-bold text-iidrc-navy">
            {caseData.case_number}
          </span>
          <span className="rounded-full border border-iidrc-gold/50 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-iidrc-gold">
            {caseData.category.replace("_", " ")}
          </span>
          <span className="rounded-full bg-iidrc-ivory/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-iidrc-ivory">
            {caseData.status.replace(/_/g, " ")}
          </span>
        </div>

        <h1 className="mt-3 font-serif text-2xl font-bold text-iidrc-ivory sm:text-3xl">
          {caseData.title}
        </h1>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-iidrc-gold/25 pt-4 text-xs text-iidrc-ivory/80 sm:grid-cols-3">
          <div>
            <span className="block font-bold uppercase text-iidrc-gold">
              Claimant
            </span>
            <span className="mt-0.5 block font-semibold text-iidrc-ivory">
              {caseData.claimant_name}
            </span>
            <span>{caseData.claimant_email}</span>
          </div>
          <div>
            <span className="block font-bold uppercase text-iidrc-gold">
              Respondent
            </span>
            <span className="mt-0.5 block font-semibold text-iidrc-ivory">
              {caseData.respondent_name || "Not specified yet"}
            </span>
            <span>{caseData.respondent_email || "—"}</span>
          </div>
          <div>
            <span className="block font-bold uppercase text-iidrc-gold">
              Active Managers
            </span>
            <span className="mt-0.5 block font-semibold text-iidrc-ivory">
              {caseData.active_managers.length} Assigned Coordinator(s)
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Operations Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT 7 COLS: CASE DOSSIER & STAGE PROGRESSION */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleCaseUpdate}
            className="space-y-4 rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory p-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-iidrc-navy/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-iidrc-navy">
                Case Proceedings &amp; Party Dossier
              </h2>
              {canManageCase && (
                <button
                  type="submit"
                  disabled={savingCase}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-4 py-2 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
                >
                  {savingCase ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Case Title
              </label>
              <input
                type="text"
                disabled={!canManageCase}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy disabled:opacity-70"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Procedural Stage
                </label>
                <select
                  disabled={!canManageCase}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CaseStatus)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy disabled:opacity-70"
                >
                  {CASE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Claim Amount (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={!canManageCase}
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  className="tabular-nums mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy disabled:opacity-70"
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
                  disabled={!canManageCase}
                  value={respondentName}
                  onChange={(e) => setRespondentName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy disabled:opacity-70"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Respondent Email
                </label>
                <input
                  type="email"
                  disabled={!canManageCase}
                  value={respondentEmail}
                  onChange={(e) => setRespondentEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy disabled:opacity-70"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Respondent Phone
                </label>
                <input
                  type="text"
                  disabled={!canManageCase}
                  value={respondentPhone}
                  onChange={(e) => setRespondentPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-sm text-iidrc-navy disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Case Summary &amp; Procedural Notes
              </label>
              <textarea
                rows={4}
                disabled={!canManageCase}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory p-3 text-sm text-iidrc-navy disabled:opacity-70"
              />
            </div>
          </form>
        </div>

        {/* RIGHT 5 COLS: ACTIVE CASE MANAGERS & IMMUTABLE AUDIT TIMELINE */}
        <div className="space-y-6 lg:col-span-5">
          {/* Active Case Managers Roster */}
          <div className="rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-iidrc-navy/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-iidrc-navy">
                Assigned Case Managers
              </h2>
              <ShieldCheck className="h-4 w-4 text-iidrc-gold" />
            </div>

            {caseData.active_managers.length === 0 ? (
              <p className="mt-4 text-xs text-iidrc-navy/70">
                No active Case Managers assigned yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {caseData.active_managers.map((mgr) => (
                  <li
                    key={mgr.manager_id}
                    className="rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                            {mgr.user_id}
                          </span>
                          <span className="rounded border border-iidrc-gold/60 bg-iidrc-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase text-iidrc-navy">
                            {mgr.assignment_role}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-iidrc-navy">
                          {mgr.full_name}
                        </p>
                        <p className="text-xs text-iidrc-navy/65">
                          {mgr.email}
                        </p>
                      </div>

                      {canAssignManagers && (
                        <button
                          type="button"
                          onClick={() => {
                            setRemovingManagerId(mgr.manager_id);
                            setRemoveReason("");
                          }}
                          title="Unassign manager"
                          className="rounded-lg border border-iidrc-navy/20 p-1.5 text-iidrc-navy/70 transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-gold"
                        >
                          <UserMinus className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {/* Inline Removal Confirmation */}
                    {removingManagerId === mgr.manager_id && (
                      <div className="mt-3 space-y-2 border-t border-iidrc-gold/30 pt-3">
                        <input
                          type="text"
                          required
                          minLength={3}
                          placeholder="Mandatory removal reason (logged in audit)..."
                          value={removeReason}
                          onChange={(e) => setRemoveReason(e.target.value)}
                          className="w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-1.5 text-xs text-iidrc-navy"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setRemovingManagerId(null)}
                            className="rounded px-2.5 py-1 text-xs font-semibold text-iidrc-navy"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={removing}
                            onClick={() => handleRemoveManager(mgr.manager_id)}
                            className="rounded bg-iidrc-navy px-3 py-1 text-xs font-bold text-iidrc-gold"
                          >
                            {removing ? "Removing..." : "Confirm Removal"}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {/* Add or Promote/Demote Case Manager Form */}
            {canAssignManagers && (
              <form
                onSubmit={handleAssignManager}
                className="mt-5 space-y-3 border-t border-iidrc-gold/35 pt-4"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  <UserPlus className="h-3.5 w-3.5 text-iidrc-gold" />
                  <span>Assign or Update Manager Role</span>
                </span>

                <select
                  required
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(e.target.value)}
                  className="w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-xs text-iidrc-navy"
                >
                  <option value="">Select Case Manager...</option>
                  {(caseManagerCandidates.length > 0
                    ? caseManagerCandidates
                    : staffUsers
                  ).map((mgr) => (
                    <option key={mgr.id} value={mgr.id}>
                      {mgr.user_id} — {mgr.full_name}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={assignmentRole}
                    onChange={(e) =>
                      setAssignmentRole(e.target.value as CaseManagerRoleType)
                    }
                    className="rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-xs text-iidrc-navy"
                  >
                    <option value="PRIMARY">PRIMARY</option>
                    <option value="CO_MANAGER">CO_MANAGER</option>
                  </select>

                  <input
                    type="text"
                    required
                    minLength={3}
                    placeholder="Assignment reason..."
                    value={assignReason}
                    onChange={(e) => setAssignReason(e.target.value)}
                    className="rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-2 text-xs text-iidrc-navy"
                  />
                </div>

                <button
                  type="submit"
                  disabled={assigning}
                  className="w-full rounded-lg bg-iidrc-gold py-2.5 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
                >
                  {assigning ? "Updating Roster..." : "Save Manager Assignment"}
                </button>
              </form>
            )}
          </div>

          {/* Immutable Case Manager Assignment History Timeline */}
          <div className="rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-iidrc-navy/10 pb-3">
              <History className="h-4 w-4 text-iidrc-gold" />
              <h2 className="font-serif text-lg font-bold text-iidrc-navy">
                Manager Assignment History
              </h2>
            </div>

            {history.length === 0 ? (
              <p className="mt-4 text-xs text-iidrc-navy/70">
                No assignment events recorded yet.
              </p>
            ) : (
              <ol className="relative mt-4 space-y-4 border-l-2 border-iidrc-gold/60 pl-4">
                {history.map((entry) => (
                  <li key={entry.id} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-iidrc-gold ring-2 ring-iidrc-ivory" />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-iidrc-navy px-1.5 py-0.5 font-mono text-[10px] font-bold text-iidrc-gold">
                        {entry.action}
                      </span>
                      <span className="font-bold text-iidrc-navy">
                        {entry.manager_name} ({entry.manager_user_code})
                      </span>
                      <span className="text-iidrc-navy/65">
                        as {entry.assignment_role}
                      </span>
                    </div>
                    {entry.reason && (
                      <p className="mt-1 text-iidrc-navy/80">
                        “{entry.reason}”
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] text-iidrc-navy/55">
                      By {entry.performed_by_user_code || "SYSTEM"} •{" "}
                      {new Date(entry.created_at).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}