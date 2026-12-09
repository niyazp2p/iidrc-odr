"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import type { UserProfileBrief } from "@/types/api";

export interface QuickHeaderAction {
  label: string;
  href: string;
  primary?: boolean;
}

interface DashboardSharedHeaderProps {
  user: UserProfileBrief;
  subtitle: string;
  actions: QuickHeaderAction[];
}

export function DashboardSharedHeader({
  user,
  subtitle,
  actions,
}: DashboardSharedHeaderProps) {
  return (
    <div className="surface-navy relative overflow-hidden rounded-2xl border border-iidrc-gold/60 bg-iidrc-navy px-6 py-6 text-iidrc-ivory shadow-lg sm:px-8 sm:py-7">
      {/* Top Specular Gold Hairline */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-iidrc-gold/30 via-iidrc-gold to-iidrc-gold/30" />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        {/* Left Identity & Context Block */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-iidrc-gold px-2.5 py-1 font-mono text-xs font-bold leading-none text-iidrc-navy">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{user.user_id}</span>
            </span>

            <span className="inline-flex items-center rounded-md border border-iidrc-gold/40 bg-iidrc-ivory/[0.06] px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.16em] text-iidrc-gold">
              {user.role.replace(/_/g, " ")} Console
            </span>
          </div>

          <h1 className="mt-3 font-serif text-2xl font-bold leading-tight text-iidrc-ivory sm:text-[1.75rem]">
            Welcome back, {user.full_name}
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-iidrc-ivory/80">
            {subtitle}
          </p>
        </div>

        {/* Right Aligned Action Cluster */}
        {actions.length > 0 && (
          <div className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end">
            {actions.map((act) => (
              <Link
                key={act.href + act.label}
                href={act.href}
                className={
                  act.primary
                    ? "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-iidrc-gold px-4 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm transition-transform hover:-translate-y-0.5"
                    : "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-iidrc-gold/55 bg-iidrc-ivory/[0.06] px-4 py-2.5 text-xs font-bold text-iidrc-ivory transition-colors hover:border-iidrc-gold hover:text-iidrc-gold"
                }
              >
                <span>{act.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}