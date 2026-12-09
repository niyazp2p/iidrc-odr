"use client";

import React, { useState } from "react";
import {
  CheckSquare,
  Download,
  Loader2,
  UserCheck,
  RefreshCw,
  X,
} from "lucide-react";
import type { LeadStatus, UserOut } from "@/types/api";

interface LeadsBulkActionBarProps {
  selectedCount: number;
  staffUsers: UserOut[];
  canUpdateLead: boolean;
  isProcessing: boolean;
  onClearSelection: () => void;
  onBulkStatusUpdate: (newStatus: LeadStatus) => Promise<void>;
  onBulkAssignCoordinator: (assigneeId: string | null) => Promise<void>;
  onExportSelectedCsv: () => void;
}

export function LeadsBulkActionBar({
  selectedCount,
  staffUsers,
  canUpdateLead,
  isProcessing,
  onClearSelection,
  onBulkStatusUpdate,
  onBulkAssignCoordinator,
  onExportSelectedCsv,
}: LeadsBulkActionBarProps) {
  const [targetStatus, setTargetStatus] = useState<LeadStatus | "">("");
  const [targetAssignee, setTargetAssignee] = useState<string>("");

  if (selectedCount === 0) return null;

  const handleApplyStatus = async () => {
    if (!targetStatus) return;
    await onBulkStatusUpdate(targetStatus);
    setTargetStatus("");
  };

  const handleApplyAssignee = async () => {
    if (targetAssignee === "") return;
    await onBulkAssignCoordinator(
      targetAssignee === "__UNASSIGN__" ? null : targetAssignee
    );
    setTargetAssignee("");
  };

  return (
    <div className="surface-navy flex flex-col justify-between gap-3 rounded-2xl border border-iidrc-gold bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory shadow-lg lg:flex-row lg:items-center">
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
        {canUpdateLead && (
          <>
            {/* Batch Status Change */}
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Bulk update lead status"
                value={targetStatus}
                disabled={isProcessing}
                onChange={(e) =>
                  setTargetStatus(e.target.value as LeadStatus | "")
                }
                className="rounded-lg border border-iidrc-gold/50 bg-iidrc-navy px-3 py-1.5 text-xs font-semibold text-iidrc-ivory focus:border-iidrc-gold focus:outline-none"
              >
                <option value="">Set Status...</option>
                <option value="NEW">NEW</option>
                <option value="CONTACTED">CONTACTED</option>
                <option value="QUALIFIED">QUALIFIED</option>
                <option value="CLOSED">CLOSED</option>
              </select>

              <button
                type="button"
                disabled={!targetStatus || isProcessing}
                onClick={handleApplyStatus}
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

            {/* Batch Coordinator Assignment */}
            {staffUsers.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Bulk assign coordinator"
                  value={targetAssignee}
                  disabled={isProcessing}
                  onChange={(e) => setTargetAssignee(e.target.value)}
                  className="max-w-[200px] rounded-lg border border-iidrc-gold/50 bg-iidrc-navy px-3 py-1.5 text-xs font-semibold text-iidrc-ivory focus:border-iidrc-gold focus:outline-none"
                >
                  <option value="">Assign Owner...</option>
                  <option value="__UNASSIGN__">Unassign Owner</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.user_id} — {u.full_name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={!targetAssignee || isProcessing}
                  onClick={handleApplyAssignee}
                  className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold bg-iidrc-gold/20 px-3 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Assign</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Export Selected Rows to CSV */}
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