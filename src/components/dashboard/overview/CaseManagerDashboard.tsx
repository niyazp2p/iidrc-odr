"use client";

import React from "react";
import Link from "next/link";
import {
  Briefcase,
  UserCheck,
  Clock,
  Inbox,
  ArrowUpRight,
  IndianRupee,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type {
  CaseOut,
  CaseStatus,
  LeadOut,
  UserProfileBrief,
} from "@/types/api";
import {
  ALL_CASE_STATUSES,
  formatCaseStatusLabel,
  getCaseStatusBadgeClass,
} from "../cases/caseHelpers";
import { DashboardSharedHeader } from "./DashboardSharedHeader";

interface CaseManagerDashboardProps {
  user: UserProfileBrief;
  assignedCases: CaseOut[];
  assignedLeads: LeadOut[];
}

export function CaseManagerDashboard({
  user,
  assignedCases,
  assignedLeads,
}: CaseManagerDashboardProps) {
  const { hasPermission } = useAuth();

  const activeCases = assignedCases.filter((c) => c.status !== "CLOSED");
  const primaryCasesCount = activeCases.filter((c) =>
    c.active_managers.some(
      (m) => m.manager_id === user.id && m.assignment_role === "PRIMARY"
    )
  ).length;
  const actionRequiredCount = activeCases.filter(
    (c) => c.status === "INTAKE" || c.status === "NOTICE_ISSUED"
  ).length;

  const headerActions = [
    {
      label: "Open My Assigned Cases",
      href: "/dashboard/cases",
      primary: true,
    },
    {
      label: "My Assigned Leads",
      href: "/dashboard/leads",
    },
  ];

  if (hasPermission("users:create_cm")) {
    headerActions.push({
      label: "Team Directory",
      href: "/dashboard/users",
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardSharedHeader
        user={user}
        subtitle="Personal dispute coordination console for your assigned ODR proceedings, party notices, and hearing milestones."
        actions={headerActions}
      />

      {/* 4 Personal Caseload KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/cases"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              My Active Cases
            </span>
            <Briefcase className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {activeCases.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            {assignedCases.length} total assigned
          </p>
        </Link>

        <div className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Primary Lead Role
            </span>
            <UserCheck className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {primaryCasesCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Cases where you lead
          </p>
        </div>

        <div className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Intake &amp; Notices
            </span>
            <Clock className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {actionRequiredCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Awaiting respondent/neutral
          </p>
        </div>

        <Link
          href="/dashboard/leads"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Assigned Leads
            </span>
            <Inbox className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {assignedLeads.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Pre-case inquiries
          </p>
        </Link>
      </div>

      {/* Middle 2-Column Split: My Assigned Caseload + Stage Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Actionable Assigned Cases */}
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-iidrc-gold/35 bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory">
            <h2 className="font-serif text-base font-bold">
              My Assigned Case Docket
            </h2>
            <Link
              href="/dashboard/cases"
              className="text-xs font-bold uppercase tracking-wider text-iidrc-gold hover:underline"
            >
              View All →
            </Link>
          </div>

          {activeCases.length === 0 ? (
            <div className="p-8 text-center text-xs text-iidrc-navy/70">
              You have no active cases assigned right now.
            </div>
          ) : (
            <div className="divide-y divide-iidrc-navy/10">
              {activeCases.slice(0, 6).map((c) => {
                const myAssignment = c.active_managers.find(
                  (m) => m.manager_id === user.id
                );
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                          {c.case_number}
                        </span>
                        {myAssignment && (
                          <span className="rounded border border-iidrc-gold/60 bg-iidrc-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase text-iidrc-navy">
                            {myAssignment.assignment_role}
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${getCaseStatusBadgeClass(
                            c.status
                          )}`}
                        >
                          {formatCaseStatusLabel(c.status)}
                        </span>
                      </div>

                      <p className="mt-1.5 truncate font-serif text-sm font-bold text-iidrc-navy">
                        {c.title}
                      </p>
                      <p className="text-xs text-iidrc-navy/70">
                        {c.claimant_name} vs.{" "}
                        {c.respondent_name || "Pending Respondent"}
                        {c.claim_amount !== null && (
                          <span className="tabular-nums ml-2 inline-flex items-center font-semibold text-iidrc-navy">
                            • <IndianRupee className="h-3 w-3 text-iidrc-gold" />
                            {c.claim_amount.toLocaleString("en-IN")}
                          </span>
                        )}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/cases/${c.id}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-iidrc-gold px-3.5 py-2 text-xs font-bold text-iidrc-navy shadow-xs"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Procedural Stage Breakdown */}
        <div className="rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory p-6 shadow-sm lg:col-span-5">
          <h2 className="border-b border-iidrc-navy/10 pb-3 font-serif text-base font-bold text-iidrc-navy">
            Caseload by Procedural Stage
          </h2>

          <div className="mt-4 space-y-3.5">
            {ALL_CASE_STATUSES.map((st: CaseStatus) => {
              const count = assignedCases.filter((c) => c.status === st).length;
              const pct =
                assignedCases.length > 0
                  ? Math.round((count / assignedCases.length) * 100)
                  : 0;

              return (
                <div key={st}>
                  <div className="flex items-center justify-between text-xs font-bold text-iidrc-navy">
                    <span>{formatCaseStatusLabel(st)}</span>
                    <span className="tabular-nums">{count}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-iidrc-navy/10">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-iidrc-gold transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}