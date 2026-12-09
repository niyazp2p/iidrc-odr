"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  UserOut,
  UserRole,
  UserRoleChangePayload,
  UserRoleChangeResponse,
} from "@/types/api";
import { formatRoleLabel } from "./userHelpers";

interface UserRoleRotationModalProps {
  user: UserOut | null;
  onClose: () => void;
  onRotated: (updatedUser: UserOut) => void;
}

export function UserRoleRotationModal({
  user,
  onClose,
  onRotated,
}: UserRoleRotationModalProps) {
  const [newRole, setNewRole] = useState<UserRole>("ADMIN");
  const [reason, setReason] = useState("");
  const [rotating, setRotating] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<UserRoleChangeResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      setNewRole(user.role === "CASE_MANAGER" ? "ADMIN" : "CASE_MANAGER");
      setReason("");
      setError("");
      setReceipt(null);
      setCopied(false);
    }
  }, [user]);

  if (!user) return null;

  const handleRotate = async (e: React.FormEvent) => {
    e.preventDefault();
    setRotating(true);
    setError("");

    try {
      const payload: UserRoleChangePayload = {
        role: newRole,
        reason: reason.trim(),
      };

      const res = await apiFetch<UserRoleChangeResponse>(
        `/users/${user.id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      );

      setReceipt(res);
      onRotated(res.user);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Role rotation failed. Please try again."
      );
    } finally {
      setRotating(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!receipt) return;
    const text = `IIDRC Portal Role Rotation\nOfficer: ${receipt.user.full_name}\nNew Role: ${receipt.new_role}\nNew User ID: ${receipt.new_user_id}\nAllotted Password: ${receipt.allotted_temporary_password}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
          <div>
            <span className="font-mono text-xs font-bold text-iidrc-gold">
              {user.user_id} • IDENTITY RE-PROVISIONING
            </span>
            <h2 className="font-serif text-lg font-bold">
              Rotate Role &amp; Allot New Corporate ID
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {receipt ? (
          <div className="space-y-4 p-6">
            <div className="rounded-xl border border-iidrc-gold bg-iidrc-navy p-5 text-iidrc-ivory">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-iidrc-gold">
                <CheckCircle2 className="h-4 w-4" />
                <span>Identity Rotated &amp; Credentials Emailed</span>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-iidrc-gold/20 pb-2">
                  <span className="text-iidrc-ivory/70">Retired ID:</span>
                  <span className="font-mono line-through text-iidrc-ivory/75">
                    {receipt.old_user_id} ({receipt.old_role})
                  </span>
                </div>
                <div className="flex justify-between border-b border-iidrc-gold/20 pb-2">
                  <span className="text-iidrc-ivory/70">New Active ID:</span>
                  <span className="rounded bg-iidrc-gold px-2 py-0.5 font-mono font-bold text-iidrc-navy">
                    {receipt.new_user_id} ({receipt.new_role})
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-iidrc-ivory/70">
                    Allotted Password:
                  </span>
                  <code className="rounded border border-iidrc-gold/40 bg-iidrc-ivory/10 px-2.5 py-1 font-mono text-sm font-bold text-iidrc-gold">
                    {receipt.allotted_temporary_password}
                  </code>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="inline-flex items-center gap-1.5 rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy hover:border-iidrc-gold"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-iidrc-gold" />
                    <span>Copied Receipt</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-iidrc-gold" />
                    <span>Copy Credentials</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRotate} className="space-y-4 p-6">
            {error && (
              <div className="rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
                {error}
              </div>
            )}

            <div className="flex items-start gap-3 rounded-xl border border-iidrc-gold/60 bg-iidrc-navy p-4 text-xs text-iidrc-ivory">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-iidrc-gold" />
              <div className="space-y-1">
                <p className="font-bold text-iidrc-gold">
                  Mandatory Governance Protocol
                </p>
                <p className="leading-relaxed text-iidrc-ivory/85">
                  Changing <strong>{user.full_name}</strong> from{" "}
                  <strong>{formatRoleLabel(user.role)}</strong> will permanently
                  archive <code>{user.user_id}</code>, issue the next sequential
                  role-prefixed ID, allot a new Argon2id password via Resend, and
                  terminate all active device sessions immediately.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Target Role <span className="text-iidrc-gold">*</span>
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
              >
                {user.role !== "CASE_MANAGER" && (
                  <option value="CASE_MANAGER">
                    CASE MANAGER (Issues next IIDRC-CM-XXX)
                  </option>
                )}
                {user.role !== "ADMIN" && (
                  <option value="ADMIN">
                    OPERATIONS ADMIN (Issues next IIDRC-AD-XXX)
                  </option>
                )}
                {user.role !== "SUPERADMIN" && (
                  <option value="SUPERADMIN">
                    SUPERADMIN (Issues next IIDRC-SA-XXX)
                  </option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Audit Reason <span className="text-iidrc-gold">*</span>
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={255}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Promoted to Regional Operations Admin"
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rotating}
                className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
              >
                {rotating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>Execute Role &amp; ID Rotation</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}