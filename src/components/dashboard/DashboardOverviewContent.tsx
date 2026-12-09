"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  ActiveSessionOut,
  AuditLogOut,
  CaseOut,
  LeadOut,
  PasswordResetTicketOut,
  UserOut,
} from "@/types/api";
import { SuperAdminDashboard } from "./overview/SuperAdminDashboard";
import { AdminDashboard } from "./overview/AdminDashboard";
import { CaseManagerDashboard } from "./overview/CaseManagerDashboard";

export function DashboardOverviewContent() {
  const { user, hasPermission } = useAuth();

  const [leads, setLeads] = useState<LeadOut[]>([]);
  const [cases, setCases] = useState<CaseOut[]>([]);
  const [users, setUsers] = useState<UserOut[]>([]);
  const [pendingResets, setPendingResets] = useState<PasswordResetTicketOut[]>(
    []
  );
  const [activeSessions, setActiveSessions] = useState<ActiveSessionOut[]>([]);
  const [recentAudits, setRecentAudits] = useState<AuditLogOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRoleWorkspace = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const isSuperAdmin = user.role === "SUPERADMIN";
      const canReadUsers = isSuperAdmin || hasPermission("users:read");

      const [
        leadsData,
        casesData,
        usersData,
        resetsData,
        sessionsData,
        auditsData,
      ] = await Promise.all([
        apiFetch<LeadOut[]>("/leads").catch(() => []),
        apiFetch<CaseOut[]>("/cases").catch(() => []),
        canReadUsers
          ? apiFetch<UserOut[]>("/users").catch(() => [])
          : Promise.resolve([]),
        isSuperAdmin
          ? apiFetch<PasswordResetTicketOut[]>(
              "/admin/password-resets?status_filter=PENDING"
            ).catch(() => [])
          : Promise.resolve([]),
        isSuperAdmin
          ? apiFetch<ActiveSessionOut[]>("/admin/overrides/sessions").catch(
              () => []
            )
          : Promise.resolve([]),
        isSuperAdmin
          ? apiFetch<AuditLogOut[]>("/audit-logs?limit=15").catch(() => [])
          : Promise.resolve([]),
      ]);

      setLeads(leadsData);
      setCases(casesData);
      setUsers(usersData);
      setPendingResets(resetsData);
      setActiveSessions(sessionsData);
      setRecentAudits(auditsData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Unable to load role command center."
      );
    } finally {
      setLoading(false);
    }
  }, [user, hasPermission]);

  useEffect(() => {
    loadRoleWorkspace();
  }, [loadRoleWorkspace]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
        <Loader2 className="h-7 w-7 animate-spin text-iidrc-navy" />
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="mx-auto mb-5 flex max-w-6xl items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {user.role === "SUPERADMIN" && (
        <SuperAdminDashboard
          user={user}
          leads={leads}
          cases={cases}
          users={users}
          pendingResets={pendingResets}
          activeSessions={activeSessions}
          recentAudits={recentAudits}
          onRefreshData={loadRoleWorkspace}
        />
      )}

      {user.role === "ADMIN" && (
        <AdminDashboard
          user={user}
          leads={leads}
          cases={cases}
          users={users}
        />
      )}

      {user.role === "CASE_MANAGER" && (
        <CaseManagerDashboard
          user={user}
          assignedCases={cases}
          assignedLeads={leads}
        />
      )}
    </>
  );
}