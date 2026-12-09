"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  MonitorSmartphone,
  ShieldCheck,
  Users,
  Briefcase,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  ActiveSessionOut,
  AuditLogOut,
  CaseOut,
  LeadOut,
  PasswordResetTicketOut,
  UserOut,
  UserProfileBrief,
} from "@/types/api";
import { DashboardSharedHeader } from "./DashboardSharedHeader";

interface SuperAdminDashboardProps {
  user: UserProfileBrief;
  leads: LeadOut[];
  cases: CaseOut[];
  users: UserOut[];
  pendingResets: PasswordResetTicketOut[];
  activeSessions: ActiveSessionOut[];
  recentAudits: AuditLogOut[];
  onRefreshData: () => Promise<void>;
}

export function SuperAdminDashboard({
  user,
  leads,
  cases,
  users,
  pendingResets,
  activeSessions,
  recentAudits,
  onRefreshData,
}: SuperAdminDashboardProps) {
  const [processingTicketId, setProcessingTicketId] = useState<string | null>(
    null
  );
  const [actionFeedback, setActionFeedback] = useState("");

  const handleQuickResetDecision = async (
    ticket: PasswordResetTicketOut,
    decision: "approve" | "reject"
  ) => {
    setProcessingTicketId(ticket.id);
    setActionFeedback("");
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/password-resets/${ticket.id}/${decision}`,
        {
          method: "POST",
          body: JSON.stringify({
            reviewer_notes: `Processed from SuperAdmin Command Center`,
          }),
        }
      );
      setActionFeedback(res.message);
      setTimeout(() => setActionFeedback(""), 4500);
      await onRefreshData();
    } catch (err) {
      setActionFeedback(
        err instanceof ApiError ? err.detail : "Action failed."
      );
    } finally {
      setProcessingTicketId(null);
    }
  };

  const criticalAuditCount = recentAudits.filter(
    (a) => a.severity === "CRITICAL" || a.severity === "WARNING"
  ).length;
  const activeStaffCount = users.filter((u) => u.status === "ACTIVE").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardSharedHeader
        user={user}
        subtitle="Full institutional sovereignty across RBAC identity rotation, reset approvals & live sessions."
        actions={[
          {
            label: "Provision Staff / Rotate Roles",
            href: "/dashboard/users",
            primary: true,
          },
          {
            label: "Verify Audit Chain",
            href: "/dashboard/audit-logs",
          },
        ]}
      />

      {actionFeedback && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* 5 Governance & Operations KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Link
          href="/dashboard/password-resets"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Reset Queue
            </span>
            <KeyRound className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {pendingResets.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Pending approvals
          </p>
        </Link>

        <Link
          href="/dashboard/sessions"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Live Sessions
            </span>
            <MonitorSmartphone className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {activeSessions.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Authenticated devices
          </p>
        </Link>

        <Link
          href="/dashboard/users"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Active Staff
            </span>
            <Users className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {activeStaffCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            {users.length} total accounts
          </p>
        </Link>

        <Link
          href="/dashboard/cases"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              ODR Docket
            </span>
            <Briefcase className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {cases.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            {leads.filter((l) => l.status === "NEW").length} new leads
          </p>
        </Link>

        <Link
          href="/dashboard/audit-logs"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Security Alerts
            </span>
            <ShieldCheck className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {criticalAuditCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Recent warn/critical events
          </p>
        </Link>
      </div>

      {/* Middle 2-Column Split: Pending Password Resets + Live Audit Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 6 Cols: Inline Password Reset Approval Queue */}
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between border-b border-iidrc-gold/35 bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory">
            <h2 className="font-serif text-base font-bold">
              Pending Password Reset Approvals
            </h2>
            <Link
              href="/dashboard/password-resets"
              className="text-xs font-bold uppercase tracking-wider text-iidrc-gold hover:underline"
            >
              Full Queue →
            </Link>
          </div>

          {pendingResets.length === 0 ? (
            <div className="p-8 text-center text-xs text-iidrc-navy/70">
              Zero pending password reset tickets awaiting SuperAdmin action.
            </div>
          ) : (
            <div className="divide-y divide-iidrc-navy/10">
              {pendingResets.slice(0, 4).map((ticket) => {
                const isBusy = processingTicketId === ticket.id;
                return (
                  <div
                    key={ticket.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                          {ticket.ticket_code}
                        </span>
                        <span className="truncate text-sm font-bold text-iidrc-navy">
                          {ticket.full_name} ({ticket.user_id})
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-iidrc-navy/70">
                        {ticket.requester_reason || "Standard reset request"} •
                        IP: {ticket.requester_ip || "—"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleQuickResetDecision(ticket, "approve")
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-2.5 py-1.5 text-xs font-bold text-iidrc-navy disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleQuickResetDecision(ticket, "reject")
                        }
                        className="rounded-lg border border-iidrc-navy/25 p-1.5 text-iidrc-navy hover:bg-iidrc-navy hover:text-iidrc-gold disabled:opacity-50"
                        title="Reject ticket"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 6 Cols: Live Immutable Audit Feed */}
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between border-b border-iidrc-gold/35 bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory">
            <h2 className="font-serif text-base font-bold">
              Recent SHA-256 Audit Ledger Events
            </h2>
            <Link
              href="/dashboard/audit-logs"
              className="text-xs font-bold uppercase tracking-wider text-iidrc-gold hover:underline"
            >
              Inspect Ledger →
            </Link>
          </div>

          {recentAudits.length === 0 ? (
            <div className="p-8 text-center text-xs text-iidrc-navy/70">
              No audit log entries recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-iidrc-navy/10">
              {recentAudits.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          entry.severity === "CRITICAL"
                            ? "bg-iidrc-navy text-iidrc-gold"
                            : "bg-iidrc-gold/25 text-iidrc-navy"
                        }`}
                      >
                        {entry.severity}
                      </span>
                      <span className="truncate font-mono text-xs font-bold text-iidrc-navy">
                        {entry.event_type}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-iidrc-navy/65">
                      Actor: {entry.actor_user_code || "PUBLIC / SYSTEM"} •
                      Hash: {entry.entry_hash.slice(0, 10)}…
                    </p>
                  </div>

                  <span className="tabular-nums shrink-0 text-[11px] text-iidrc-navy/60">
                    {new Date(entry.created_at).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Governance Launchpad */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/users"
          className="group flex items-center justify-between rounded-2xl border border-iidrc-gold/50 bg-iidrc-navy p-5 text-iidrc-ivory shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-iidrc-gold">
              Identity Rotation
            </span>
            <p className="mt-1 font-serif text-base font-bold">
              Promote &amp; Re-Provision Staff
            </p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-iidrc-gold" />
        </Link>

        <Link
          href="/dashboard/sessions"
          className="group flex items-center justify-between rounded-2xl border border-iidrc-gold/50 bg-iidrc-navy p-5 text-iidrc-ivory shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-iidrc-gold">
              Session Control
            </span>
            <p className="mt-1 font-serif text-base font-bold">
              Terminate Suspicious Devices
            </p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-iidrc-gold" />
        </Link>

        <Link
          href="/dashboard/leads"
          className="group flex items-center justify-between rounded-2xl border border-iidrc-gold/50 bg-iidrc-navy p-5 text-iidrc-ivory shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-iidrc-gold">
              Secretariat Intake
            </span>
            <p className="mt-1 font-serif text-base font-bold">
              Oversee All Leads &amp; Cases
            </p>
          </div>
          <ArrowUpRight className="h-5 w-5 text-iidrc-gold" />
        </Link>
      </div>
    </div>
  );
}