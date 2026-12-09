"use client";

import React from "react";
import {
  UserCog,
  RefreshCw,
  ShieldCheck,
  LogOut,
  KeyRound,
  History,
} from "lucide-react";
import type { UserOut } from "@/types/api";
import { formatRoleLabel, getUserStatusBadgeClass } from "./userHelpers";

interface UsersTableProps {
  users: UserOut[];
  isSuperAdmin: boolean;
  canUpdateUser: boolean;
  onEditUser: (user: UserOut) => void;
  onRotateRole: (user: UserOut) => void;
  onEditPermissions: (user: UserOut) => void;
  onForceLogout: (user: UserOut) => void;
  onTriggerReset: (user: UserOut) => void;
}

export function UsersTable({
  users,
  isSuperAdmin,
  canUpdateUser,
  onEditUser,
  onRotateRole,
  onEditPermissions,
  onForceLogout,
  onTriggerReset,
}: UsersTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.12em] text-iidrc-gold">
              <th className="px-4 py-3.5">Corporate ID &amp; Lineage</th>
              <th className="px-4 py-3.5">Officer &amp; Contact</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Last Activity</th>
              <th className="px-4 py-3.5 text-right">Governance Controls</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-iidrc-navy/10 text-sm">
            {users.map((u) => (
              <tr
                key={u.id}
                className="transition-colors hover:bg-iidrc-navy/[0.03]"
              >
                {/* 1. Corporate User ID + Archived Lineage */}
                <td className="whitespace-nowrap px-4 py-4 align-top">
                  <span className="inline-block rounded bg-iidrc-navy px-2.5 py-1 font-mono text-xs font-bold text-iidrc-gold">
                    {u.user_id}
                  </span>

                  {u.previous_user_ids.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      <History className="h-3 w-3 text-iidrc-gold" />
                      {u.previous_user_ids.map((oldId) => (
                        <span
                          key={oldId}
                          title="Retired ID preserved in audit lineage"
                          className="rounded border border-iidrc-navy/20 bg-iidrc-navy/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-iidrc-navy/70 line-through"
                        >
                          {oldId}
                        </span>
                      ))}
                    </div>
                  )}
                </td>

                {/* 2. Name, Email, Phone */}
                <td className="px-4 py-4 align-top">
                  <div className="font-bold text-iidrc-navy">{u.full_name}</div>
                  <div className="text-xs text-iidrc-navy/75">{u.email}</div>
                  {u.phone && (
                    <div className="tabular-nums text-xs text-iidrc-navy/60">
                      {u.phone}
                    </div>
                  )}
                </td>

                {/* 3. Role */}
                <td className="whitespace-nowrap px-4 py-4 align-top">
                  <span className="inline-block rounded border border-iidrc-navy/20 bg-iidrc-navy/[0.05] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                    {formatRoleLabel(u.role)}
                  </span>
                  <span className="mt-1 block text-[11px] text-iidrc-navy/60">
                    {u.effective_permissions.length} scopes
                  </span>
                </td>

                {/* 4. Status */}
                <td className="whitespace-nowrap px-4 py-4 align-top">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getUserStatusBadgeClass(
                      u.status
                    )}`}
                  >
                    {u.status.replace("_", " ")}
                  </span>
                </td>

                {/* 5. Last Login */}
                <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-iidrc-navy/75">
                  {u.last_login_at ? (
                    <>
                      <div className="tabular-nums font-medium">
                        {new Date(u.last_login_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div className="font-mono text-[11px] text-iidrc-navy/55">
                        {u.last_login_ip || "—"}
                      </div>
                    </>
                  ) : (
                    <span className="italic text-iidrc-navy/50">
                      Never signed in
                    </span>
                  )}
                </td>

                {/* 6. Actions */}
                <td className="whitespace-nowrap px-4 py-4 text-right align-top">
                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                    {canUpdateUser && (
                      <button
                        type="button"
                        onClick={() => onEditUser(u)}
                        title="Edit profile or account status"
                        className="inline-flex items-center gap-1 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-2.5 py-1.5 text-xs font-bold text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
                      >
                        <UserCog className="h-3.5 w-3.5 text-iidrc-gold" />
                        <span>Edit</span>
                      </button>
                    )}

                    {isSuperAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => onRotateRole(u)}
                          title="Rotate role & re-provision sequential corporate ID"
                          className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-2.5 py-1.5 text-xs font-bold text-iidrc-navy shadow-xs transition-transform hover:-translate-y-0.5"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Rotate Role</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditPermissions(u)}
                          title="Configure per-user RBAC permission overrides"
                          className="inline-flex items-center gap-1 rounded-lg border border-iidrc-gold/60 bg-iidrc-navy px-2.5 py-1.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>RBAC</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onTriggerReset(u)}
                          title="Trigger immediate password reset email"
                          className="rounded-lg border border-iidrc-navy/20 p-1.5 text-iidrc-navy/75 transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-gold"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onForceLogout(u)}
                          title="Force-logout all active sessions for this user"
                          className="rounded-lg border border-iidrc-navy/20 p-1.5 text-iidrc-navy/75 transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-gold"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}