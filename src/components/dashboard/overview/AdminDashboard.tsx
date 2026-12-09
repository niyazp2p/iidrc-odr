"use client";

import React from "react";
import Link from "next/link";
import {
  Inbox,
  CheckCircle2,
  Briefcase,
  Users,
  ArrowUpRight,
} from "lucide-react";
import type {
  CaseOut,
  LeadOut,
  UserOut,
  UserProfileBrief,
} from "@/types/api";
import { DashboardSharedHeader } from "./DashboardSharedHeader";

interface AdminDashboardProps {
  user: UserProfileBrief;
  leads: LeadOut[];
  cases: CaseOut[];
  users: UserOut[];
}

export function AdminDashboard({
  user,
  leads,
  cases,
  users,
}: AdminDashboardProps) {
  const newLeads = leads.filter((l) => l.status === "NEW");
  const qualifiedLeads = leads.filter((l) => l.status === "QUALIFIED");
  const intakeCases = cases.filter((c) => c.status === "INTAKE");
  const activeCaseManagers = users.filter(
    (u) => u.role === "CASE_MANAGER" && u.status === "ACTIVE"
  );

  // Compute live caseload per Case Manager
  const managerWorkloads = activeCaseManagers.map((mgr) => {
    let primaryCount = 0;
    let coManagerCount = 0;
    cases.forEach((c) => {
      if (c.status === "CLOSED") return;
      c.active_managers.forEach((assign) => {
        if (assign.manager_id === mgr.id) {
          if (assign.assignment_role === "PRIMARY") primaryCount += 1;
          else coManagerCount += 1;
        }
      });
    });
    return {
      ...mgr,
      primaryCount,
      coManagerCount,
      totalActive: primaryCount + coManagerCount,
    };
  });

  const priorityLeads = [...qualifiedLeads, ...newLeads].slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DashboardSharedHeader
        user={user}
        subtitle="Operations command for secretariat lead triage, atomic case conversion, and Case Manager workload allocation."
        actions={[
          {
            label: "Triage & Convert Leads",
            href: "/dashboard/leads",
            primary: true,
          },
          {
            label: "Manage Cases & Assignments",
            href: "/dashboard/cases",
          },
        ]}
      />

      {/* 4 Operations KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/leads"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              New Inquiries
            </span>
            <Inbox className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {newLeads.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Awaiting initial outreach
          </p>
        </Link>

        <Link
          href="/dashboard/leads"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Ready to Convert
            </span>
            <CheckCircle2 className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {qualifiedLeads.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Qualified leads
          </p>
        </Link>

        <Link
          href="/dashboard/cases"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Intake Docket
            </span>
            <Briefcase className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {intakeCases.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Of {cases.length} total cases
          </p>
        </Link>

        <Link
          href="/dashboard/users"
          className="rounded-2xl border border-iidrc-gold/60 bg-iidrc-ivory p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-iidrc-gold"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-iidrc-navy/70">
              Case Managers
            </span>
            <Users className="h-4 w-4 text-iidrc-gold" />
          </div>
          <div className="tabular-nums mt-2.5 font-serif text-3xl font-bold text-iidrc-navy">
            {activeCaseManagers.length}
          </div>
          <p className="mt-1 text-xs font-semibold text-iidrc-navy/70">
            Active coordinators
          </p>
        </Link>
      </div>

      {/* Middle 2-Column Split: Priority Conversion Queue + Case Manager Workload */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 6 Cols: Lead-to-Case Priority Queue */}
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between border-b border-iidrc-gold/35 bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory">
            <h2 className="font-serif text-base font-bold">
              Priority Lead Triage &amp; Conversion Queue
            </h2>
            <Link
              href="/dashboard/leads"
              className="text-xs font-bold uppercase tracking-wider text-iidrc-gold hover:underline"
            >
              Open Table →
            </Link>
          </div>

          {priorityLeads.length === 0 ? (
            <div className="p-8 text-center text-xs text-iidrc-navy/70">
              All incoming leads have been processed or converted.
            </div>
          ) : (
            <div className="divide-y divide-iidrc-navy/10">
              {priorityLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                        {lead.lead_code}
                      </span>
                      <span className="truncate font-bold text-iidrc-navy">
                        {lead.full_name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-iidrc-navy/70">
                      {lead.state} • {lead.dispute_path || "General Inquiry"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full border border-iidrc-gold/60 bg-iidrc-gold/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-iidrc-navy">
                      {lead.status}
                    </span>
                    <Link
                      href="/dashboard/leads"
                      className="rounded-lg bg-iidrc-gold p-1.5 text-iidrc-navy"
                      title="Open in Leads Pipeline"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 6 Cols: Case Manager Workload Distribution */}
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between border-b border-iidrc-gold/35 bg-iidrc-navy px-5 py-3.5 text-iidrc-ivory">
            <h2 className="font-serif text-base font-bold">
              Case Manager Workload Distribution
            </h2>
            <Link
              href="/dashboard/users"
              className="text-xs font-bold uppercase tracking-wider text-iidrc-gold hover:underline"
            >
              Provision CM →
            </Link>
          </div>

          {managerWorkloads.length === 0 ? (
            <div className="p-8 text-center text-xs text-iidrc-navy/70">
              No active Case Managers provisioned yet.
            </div>
          ) : (
            <div className="divide-y divide-iidrc-navy/10">
              {managerWorkloads.map((mgr) => (
                <div
                  key={mgr.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-[11px] font-bold text-iidrc-gold">
                        {mgr.user_id}
                      </span>
                      <span className="font-bold text-iidrc-navy">
                        {mgr.full_name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-iidrc-navy/65">
                      {mgr.primaryCount} Primary • {mgr.coManagerCount}{" "}
                      Co-Manager
                    </p>
                  </div>

                  <span className="tabular-nums rounded-lg border border-iidrc-gold/60 bg-iidrc-gold/20 px-3 py-1 text-xs font-bold text-iidrc-navy">
                    {mgr.totalActive} Active
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}