"use client";

import React, { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  LeadOut,
  LeadStatus,
  LeadUpdatePayload,
  UserOut,
} from "@/types/api";

interface LeadTriageDrawerProps {
  lead: LeadOut | null;
  staffUsers: UserOut[];
  onClose: () => void;
  onUpdated: (updatedLead: LeadOut) => void;
}

export function LeadTriageDrawer({
  lead,
  staffUsers,
  onClose,
  onUpdated,
}: LeadTriageDrawerProps) {
  const [status, setStatus] = useState<LeadStatus>("NEW");
  const [notes, setNotes] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (lead) {
      setStatus(lead.status);
      setNotes(lead.internal_notes || "");
      setAssigneeId(lead.assigned_to_id || "");
      setError("");
    }
  }, [lead]);

  if (!lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload: LeadUpdatePayload = {
        status,
        internal_notes: notes,
        assigned_to_id: assigneeId || null,
      };
      const updated = await apiFetch<LeadOut>(`/leads/${lead.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Could not update lead triage."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-iidrc-navy/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-iidrc-gold bg-iidrc-ivory p-6 shadow-2xl">
        <div>
          <div className="flex items-center justify-between border-b border-iidrc-gold/40 pb-4">
            <div>
              <span className="font-mono text-xs font-bold text-iidrc-gold">
                {lead.lead_code}
              </span>
              <h2 className="font-serif text-xl font-bold text-iidrc-navy">
                Edit Inquiry
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-iidrc-navy/20 p-1.5 text-iidrc-navy hover:border-iidrc-gold"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            id="lead-triage-form"
            onSubmit={handleSubmit}
            className="mt-5 space-y-4"
          >
            {error && (
              <div className="rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Pipeline Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                disabled={lead.status === "CONVERTED"}
                className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              >
                <option value="NEW">NEW</option>
                <option value="CONTACTED">CONTACTED</option>
                <option value="QUALIFIED">QUALIFIED</option>
                <option value="CLOSED">CLOSED</option>
                {lead.status === "CONVERTED" && (
                  <option value="CONVERTED">CONVERTED</option>
                )}
              </select>
            </div>

            {staffUsers.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Assigned Coordinator / Manager
                </label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.user_id} — {u.full_name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Internal Edit Notes
              </label>
              <textarea
                rows={5}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Record call summary, document readiness, or scheduling notes..."
                className="mt-1.5 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory p-3 text-sm text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
              />
            </div>
          </form>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-iidrc-gold/40 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-navy/25 px-4 py-2.5 text-xs font-bold text-iidrc-navy"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="lead-triage-form"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-5 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Save Edit</span>
          </button>
        </div>
      </div>
    </div>
  );
}