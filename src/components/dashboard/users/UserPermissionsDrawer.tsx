"use client";

import React, { useEffect, useState } from "react";
import { X, ShieldCheck, Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  UserOut,
  UserPermissionsUpdatePayload,
} from "@/types/api";
import { RBAC_PERMISSION_GROUPS } from "./userHelpers";

interface UserPermissionsDrawerProps {
  user: UserOut | null;
  onClose: () => void;
  onSaved: (updatedUser: UserOut) => void;
}

export function UserPermissionsDrawer({
  user,
  onClose,
  onSaved,
}: UserPermissionsDrawerProps) {
  const [grantedSet, setGrantedSet] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setGrantedSet(new Set(user.effective_permissions));
      setError("");
    }
  }, [user]);

  if (!user) return null;

  const togglePermission = (key: string) => {
    setGrantedSet((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const allKeys = RBAC_PERMISSION_GROUPS.flatMap((g) =>
        g.items.map((i) => i.key)
      );
      const payload: UserPermissionsUpdatePayload = {
        overrides: allKeys.map((key) => ({
          permission_key: key,
          is_granted: grantedSet.has(key),
        })),
      };

      const updated = await apiFetch<UserOut>(
        `/users/${user.id}/permissions`,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      );

      onSaved(updated);
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Failed to save RBAC overrides."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-iidrc-navy/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-lg flex-col justify-between border-l border-iidrc-gold bg-iidrc-ivory p-6 shadow-2xl">
        <div className="overflow-y-auto pr-1">
          <div className="flex items-center justify-between border-b border-iidrc-gold/40 pb-4">
            <div>
              <span className="font-mono text-xs font-bold text-iidrc-gold">
                {user.user_id} • {user.role}
              </span>
              <h2 className="font-serif text-xl font-bold text-iidrc-navy">
                Granular RBAC Permission Matrix
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-iidrc-navy/20 p-1.5 text-iidrc-navy"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
              {error}
            </div>
          )}

          <form id="rbac-matrix-form" onSubmit={handleSave} className="mt-5 space-y-5">
            {RBAC_PERMISSION_GROUPS.map((group) => (
              <div
                key={group.group}
                className="rounded-xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-4"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  {group.group}
                </h3>
                <div className="mt-3 space-y-2">
                  {group.items.map((item) => {
                    const checked = grantedSet.has(item.key);
                    return (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-iidrc-navy/10 bg-iidrc-ivory px-3 py-2 text-xs transition-colors hover:border-iidrc-gold"
                      >
                        <div>
                          <span className="block font-bold text-iidrc-navy">
                            {item.label}
                          </span>
                          <code className="font-mono text-[10px] text-iidrc-navy/60">
                            {item.key}
                          </code>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(item.key)}
                          className="h-4 w-4 rounded accent-iidrc-gold"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </form>
        </div>

        <div className="mt-4 flex items-center justify-end gap-3 border-t border-iidrc-gold/40 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="rbac-matrix-form"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            <span>Save Permission Overrides</span>
          </button>
        </div>
      </div>
    </div>
  );
}