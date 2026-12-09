"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  UserPlus,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  ForceLogoutPayload,
  UserOut,
  UserRole,
  UserStatus,
  UserUpdatePayload,
} from "@/types/api";
import { exportUsersToCsv } from "./userHelpers";
import { UsersTable } from "./UsersTable";
import { UserCreateModal } from "./UserCreateModal";
import { UserRoleRotationModal } from "./UserRoleRotationModal";
import { UserPermissionsDrawer } from "./UserPermissionsDrawer";

export function UsersDirectoryContent() {
  const { user: currentUser, hasPermission } = useAuth();
  const isSuperAdmin = currentUser?.role === "SUPERADMIN";
  const canCreateStaff =
    isSuperAdmin || hasPermission("users:create_cm");
  const canUpdateUser = isSuperAdmin || hasPermission("users:update");

  const [users, setUsers] = useState<UserOut[]>([]);
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Modals / Drawers
  const [createOpen, setCreateOpen] = useState(false);
  const [rotatingUser, setRotatingUser] = useState<UserOut | null>(null);
  const [rbacUser, setRbacUser] = useState<UserOut | null>(null);

  // Edit Profile / Status Modal
  const [editingUser, setEditingUser] = useState<UserOut | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editStatus, setEditStatus] = useState<UserStatus>("ACTIVE");
  const [savingEdit, setSavingEdit] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 5000);
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = roleFilter !== "ALL" ? `?role=${roleFilter}` : "";
      const data = await apiFetch<UserOut[]>(`/users${query}`);
      setUsers(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to load staff directory."
      );
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.user_id.toLowerCase().includes(q) ||
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.previous_user_ids.some((old) => old.toLowerCase().includes(q))
    );
  }, [users, searchQuery]);

  const openEditModal = (u: UserOut) => {
    setEditingUser(u);
    setEditName(u.full_name);
    setEditPhone(u.phone || "");
    setEditStatus(u.status);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    setError("");
    try {
      const payload: UserUpdatePayload = {
        full_name: editName.trim(),
        phone: editPhone.trim() || null,
        status: editStatus,
      };
      const updated = await apiFetch<UserOut>(`/users/${editingUser.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingUser(null);
      showToast(`Updated profile for ${updated.user_id}.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Could not update staff account."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleForceLogout = async (target: UserOut) => {
    setError("");
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/overrides/users/${target.id}/force-logout`,
        {
          method: "POST",
          body: JSON.stringify({
            reason: "Manual security termination from Staff Directory",
          } satisfies ForceLogoutPayload),
        }
      );
      showToast(res.message);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Force-logout failed."
      );
    }
  };

  const handleTriggerReset = async (target: UserOut) => {
    setError("");
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/overrides/users/${target.id}/trigger-reset`,
        { method: "POST" }
      );
      showToast(res.message);
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Could not trigger password reset."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header & Top Action Buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
            Identity &amp; Access Governance
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
            Staff Directory &amp; Role-Bound IDs
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            disabled={loading || filteredUsers.length === 0}
            onClick={() => {
              exportUsersToCsv(filteredUsers);
              showToast(`Exported ${filteredUsers.length} staff record(s).`);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-2.5 text-xs font-bold text-iidrc-gold shadow-xs transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filteredUsers.length})</span>
          </button>

          {canCreateStaff && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-iidrc-gold px-4 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <UserPlus className="h-4 w-4" />
              <span>Provision Staff</span>
            </button>
          )}
        </div>
      </div>

      {/* Search + Role Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-iidrc-navy/50" />
          <input
            type="text"
            placeholder="Search active ID, archived ID, officer name, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory py-2 pl-10 pr-4 text-sm text-iidrc-navy placeholder:text-iidrc-navy/45 focus:border-iidrc-gold focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "SUPERADMIN", "ADMIN", "CASE_MANAGER"] as const).map(
            (r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
                  roleFilter === r
                    ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold"
                    : "border-iidrc-navy/15 bg-iidrc-ivory text-iidrc-navy/75 hover:border-iidrc-gold"
                }`}
              >
                {r.replace("_", " ")}
              </button>
            )
          )}
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold shadow-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-52 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
          <Loader2 className="h-6 w-6 animate-spin text-iidrc-navy" />
        </div>
      ) : (
        <UsersTable
          users={filteredUsers}
          isSuperAdmin={isSuperAdmin}
          canUpdateUser={canUpdateUser}
          onEditUser={openEditModal}
          onRotateRole={setRotatingUser}
          onEditPermissions={setRbacUser}
          onForceLogout={handleForceLogout}
          onTriggerReset={handleTriggerReset}
        />
      )}

      {/* Provision New Staff Modal */}
      <UserCreateModal
        isOpen={createOpen}
        isSuperAdmin={isSuperAdmin}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          setUsers((prev) => [created, ...prev]);
          showToast(`Provisioned ${created.user_id} (${created.full_name}).`);
        }}
      />

      {/* Role-Bound Identity Rotation Modal */}
      <UserRoleRotationModal
        user={rotatingUser}
        onClose={() => setRotatingUser(null)}
        onRotated={(updated) => {
          setUsers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }}
      />

      {/* Granular RBAC Permission Matrix Drawer */}
      <UserPermissionsDrawer
        user={rbacUser}
        onClose={() => setRbacUser(null)}
        onSaved={(updated) => {
          setUsers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
          showToast(`Saved RBAC overrides for ${updated.user_id}.`);
        }}
      />

      {/* Edit Profile & Account Status Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
              <div>
                <span className="font-mono text-xs font-bold text-iidrc-gold">
                  {editingUser.user_id}
                </span>
                <h2 className="font-serif text-lg font-bold">
                  Edit Staff Profile &amp; Status
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Phone
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                  Account Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                  className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                  <option value="LOCKED">LOCKED</option>
                  <option value="PENDING_RESET">PENDING_RESET</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}