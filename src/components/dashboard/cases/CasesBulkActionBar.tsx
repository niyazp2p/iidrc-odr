"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  Download,
  Loader2,
  RefreshCw,
  UserPlus,
  X,
} from "lucide-react";
import type {
  CaseManagerRoleType,
  CaseStatus,
  UserOut,
} from "@/types/api";
import { ALL_CASE_STATUSES, formatCaseStatusLabel } from "./caseHelpers";

interface CasesBulkActionBarProps {
  selectedCount: number;
  staffUsers: UserOut[];
  canManageCase: boolean;
  canAssignManagers: boolean;
  isProcessing: boolean;
  onClearSelection: () => void;
  onBulkStageUpdate: (newStatus: CaseStatus) => Promise<void>;
  onBulkAssignManager: (
    managerId: string,
    role: CaseManagerRoleType
  ) => Promise<void>;
  onExportSelectedCsv: () => void;
}

export function CasesBulkActionBar({
  selectedCount,
  staffUsers,
  canManageCase,
  canAssignManagers,
  isProcessing,
  onClearSelection,
  onBulkStageUpdate,
  onBulkAssignManager,
  onExportSelectedCsv,
}: CasesBulkActionBarProps) {
  const [targetStatus, setTargetStatus] = useState<CaseStatus | "">("");
  const [targetManagerId, setTargetManagerId] = useState<string>("");
  const [targetRole, setTargetRole] =
    useState<CaseManagerRoleType>("CO_MANAGER");

  if (selectedCount === 0) return null;

  const caseManagers = staffUsers.filter((u) => u.role === "CASE_MANAGER");
  const managerChoices = caseManagers.length > 0 ? caseManagers : staffUsers;

  const handleApplyStage = async () => {
    if (!targetStatus) return;
    await onBulkStageUpdate(targetStatus);
    setTargetStatus("");
  };

  const handleApplyAssign = async () => {
    if (!targetManagerId) return;
    await onBulkAssignManager(targetManagerId, targetRole);
    setTargetManagerId("");
  };

  return (
    <div className="surface-navy flex flex-col justify-between gap-3 rounded-2xl border border-iidrc-gold bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory shadow-lg xl:flex-row xl:items-center">
      {/* Left Selection Counter */}
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-3 py-1 text-xs font-bold text-iidrc-navy">
          <CheckSquare className="h-3.5 w-3.5" />
          <span className="tabular-nums">{selectedCount} Selected</span>
        </span>

        <button
          type="button"
          onClick={onClearSelection}
          disabled={isProcessing}
          className="inline-flex items-center gap-1 text-xs font-semibold text-iidrc-ivory/75 underline decoration-iidrc-gold/60 underline-offset-4 hover:text-iidrc-gold disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>

      {/* Right Bulk Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {canManageCase && (
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Bulk update procedural stage"
              value={targetStatus}
              disabled={isProcessing}
              onChange={(e) =>
                setTargetStatus(e.target.value as CaseStatus | "")
              }
              className="rounded-lg border border-iidrc-gold/50 bg-iidrc-navy px-3 py-1.5 text-xs font-semibold text-iidrc-ivory focus:border-iidrc-gold focus:outline-none"
            >
              <option value="">Advance Stage...</option>
              {ALL_CASE_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {formatCaseStatusLabel(st)}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!targetStatus || isProcessing}
              onClick={handleApplyStage}
              className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold bg-iidrc-gold/20 px-3 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isProcessing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Apply</span>
            </button>
          </div>
        )}

        {canAssignManagers && managerChoices.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Bulk select Case Manager"
              value={targetManagerId}
              disabled={isProcessing}
              onChange={(e) => setTargetManagerId(e.target.value)}
              className="max-w-[190px] rounded-lg border border-iidrc-gold/50 bg-iidrc-navy px-3 py-1.5 text-xs font-semibold text-iidrc-ivory focus:border-iidrc-gold focus:outline-none"
            >
              <option value="">Assign Manager...</option>
              {managerChoices.map((mgr) => (
                <option key={mgr.id} value={mgr.id}>
                  {mgr.user_id} — {mgr.full_name}
                </option>
              ))}
            </select>

            <select
              aria-label="Assignment role"
              value={targetRole}
              disabled={isProcessing}
              onChange={(e) =>
                setTargetRole(e.target.value as CaseManagerRoleType)
              }
              className="rounded-lg border border-iidrc-gold/50 bg-iidrc-navy px-2.5 py-1.5 text-xs font-semibold text-iidrc-ivory focus:border-iidrc-gold focus:outline-none"
            >
              <option value="CO_MANAGER">CO_MANAGER</option>
              <option value="PRIMARY">PRIMARY</option>
            </select>

            <button
              type="button"
              disabled={!targetManagerId || isProcessing}
              onClick={handleApplyAssign}
              className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold bg-iidrc-gold/20 px-3 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:cursor-not-allowed disabled:opacity-40"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Assign</span>
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={isProcessing}
          onClick={onExportSelectedCsv}
          className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-3.5 py-1.5 text-xs font-bold text-iidrc-navy shadow-xs transition-colors hover:bg-iidrc-ivory disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Selected CSV</span>
        </button>
      </div>
    </div>
  );
}