"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Download,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  AuditChainVerifyResponse,
  AuditLogOut,
  AuditSeverity,
} from "@/types/api";

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r\n|\r|\n/g, " ").trim();
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function exportAuditLogsToCsv(logs: AuditLogOut[]) {
  if (logs.length === 0) return;

  const headers = [
    "Timestamp (IST)",
    "Severity",
    "Event Type",
    "Actor User ID",
    "Actor Role",
    "Target User ID",
    "Resource Type",
    "Resource ID",
    "IP Address",
    "Details JSON",
    "Previous SHA-256 Hash",
    "Entry SHA-256 Hash",
  ];

  const rows = logs.map((l) => [
    escapeCsvCell(
      new Date(l.created_at).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "medium",
      })
    ),
    escapeCsvCell(l.severity),
    escapeCsvCell(l.event_type),
    escapeCsvCell(l.actor_user_code || "SYSTEM"),
    escapeCsvCell(l.actor_role || ""),
    escapeCsvCell(l.target_user_code || ""),
    escapeCsvCell(l.resource_type || ""),
    escapeCsvCell(l.resource_id || ""),
    escapeCsvCell(l.ip_address || ""),
    escapeCsvCell(l.details ? JSON.stringify(l.details) : ""),
    escapeCsvCell(l.prev_hash),
    escapeCsvCell(l.entry_hash),
  ].join(","));

  const csvContent =
    "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `iidrc-audit-ledger-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AuditLogsContent() {
  const [logs, setLogs] = useState<AuditLogOut[]>([]);
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | "ALL">(
    "ALL"
  );
  const [actorFilter, setActorFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Expanded JSON Details Row
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Chain Verification State
  const [verifying, setVerifying] = useState(false);
  const [chainResult, setChainResult] =
    useState<AuditChainVerifyResponse | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("limit", "150");
      if (severityFilter !== "ALL") params.set("severity", severityFilter);
      if (actorFilter.trim()) {
        params.set("actor_user_code", actorFilter.trim().toUpperCase());
      }
      if (eventFilter.trim()) {
        params.set("event_type", eventFilter.trim().toUpperCase());
      }

      const data = await apiFetch<AuditLogOut[]>(
        `/audit-logs?${params.toString()}`
      );
      setLogs(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to load audit ledger."
      );
    } finally {
      setLoading(false);
    }
  }, [severityFilter, actorFilter, eventFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleVerifyChain = async () => {
    setVerifying(true);
    setError("");
    try {
      const res = await apiFetch<AuditChainVerifyResponse>(
        "/audit-logs/verify-chain?limit=5000"
      );
      setChainResult(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "SHA-256 chain verification request failed."
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header & Integrity Action */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
            SHA-256 Cryptographic Compliance Ledger
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
            Immutable Security Audit Logs
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={loading || logs.length === 0}
            onClick={() => exportAuditLogsToCsv(logs)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-iidrc-navy/25 bg-iidrc-ivory px-4 py-2.5 text-xs font-bold text-iidrc-navy hover:border-iidrc-gold disabled:opacity-45"
          >
            <Download className="h-4 w-4 text-iidrc-gold" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            disabled={verifying}
            onClick={handleVerifyChain}
            className="inline-flex items-center gap-1.5 rounded-xl bg-iidrc-gold px-4 py-2.5 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
          >
            {verifying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <span>Verify SHA-256 Chain</span>
          </button>
        </div>
      </div>

      {/* Chain Integrity Result Banner */}
      {chainResult && (
        <div className="surface-navy flex items-start gap-3 rounded-2xl border border-iidrc-gold bg-iidrc-navy p-4 text-xs text-iidrc-ivory shadow-md">
          {chainResult.valid ? (
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
          ) : (
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-iidrc-gold" />
          )}
          <div>
            <p className="font-bold text-iidrc-gold">
              {chainResult.valid
                ? "Cryptographic Hash Chain Verified — Zero Tampering Detected"
                : "Integrity Alert — Hash Chain Mismatch Detected"}
            </p>
            <p className="mt-0.5 text-iidrc-ivory/85">
              {chainResult.message ||
                `Verified ${
                  chainResult.checked_entries ??
                  chainResult.total_checked ??
                  logs.length
                } sequential SHA-256 records.`}
            </p>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/[0.03] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "INFO", "WARNING", "CRITICAL"] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
                severityFilter === sev
                  ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold"
                  : "border-iidrc-navy/15 bg-iidrc-ivory text-iidrc-navy/75 hover:border-iidrc-gold"
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-iidrc-navy/50" />
            <input
              type="text"
              placeholder="Actor ID (e.g. IIDRC-SA-001)"
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              className="rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory py-2 pl-8 pr-3 font-mono text-xs text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
            />
          </div>

          <input
            type="text"
            placeholder="Event (e.g. LOGIN_SUCCESS)"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="rounded-xl border border-iidrc-navy/20 bg-iidrc-ivory px-3 py-2 font-mono text-xs text-iidrc-navy focus:border-iidrc-gold focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-iidrc-gold bg-iidrc-navy p-4 text-sm text-iidrc-ivory">
          <AlertCircle className="h-4 w-4 text-iidrc-gold" />
          <span>{error}</span>
        </div>
      )}

      {/* Immutable Ledger Table */}
      {loading ? (
        <div className="flex h-52 items-center justify-center rounded-2xl border border-iidrc-gold/40 bg-iidrc-navy/5">
          <Loader2 className="h-6 w-6 animate-spin text-iidrc-navy" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.12em] text-iidrc-gold">
                  <th className="px-3.5 py-3.5">Timestamp (IST)</th>
                  <th className="px-3.5 py-3.5">Severity</th>
                  <th className="px-3.5 py-3.5">Event &amp; Resource</th>
                  <th className="px-3.5 py-3.5">Actor / Target</th>
                  <th className="px-3.5 py-3.5">SHA-256 Chain</th>
                  <th className="px-3.5 py-3.5 text-right">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-iidrc-navy/10 text-xs">
                {logs.map((entry) => {
                  const isExpanded = expandedId === entry.id;
                  return (
                    <React.Fragment key={entry.id}>
                      <tr className="transition-colors hover:bg-iidrc-navy/[0.03]">
                        <td className="tabular-nums whitespace-nowrap px-3.5 py-3.5 align-top text-iidrc-navy/80">
                          {new Date(entry.created_at).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3.5 align-top">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              entry.severity === "CRITICAL"
                                ? "border-iidrc-gold bg-iidrc-navy text-iidrc-gold"
                                : entry.severity === "WARNING"
                                  ? "border-iidrc-gold bg-iidrc-gold/25 text-iidrc-navy"
                                  : "border-iidrc-navy/20 bg-iidrc-ivory text-iidrc-navy/75"
                            }`}
                          >
                            {entry.severity}
                          </span>
                        </td>

                        <td className="px-3.5 py-3.5 align-top">
                          <div className="font-mono font-bold text-iidrc-navy">
                            {entry.event_type}
                          </div>
                          {entry.resource_id && (
                            <div className="mt-0.5 text-[11px] text-iidrc-navy/65">
                              {entry.resource_type}:{" "}
                              <span className="font-mono font-semibold">
                                {entry.resource_id}
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3.5 align-top">
                          <div className="font-mono font-bold text-iidrc-navy">
                            {entry.actor_user_code || "PUBLIC / SYSTEM"}
                          </div>
                          {entry.target_user_code && (
                            <div className="text-[11px] text-iidrc-navy/65">
                              → Target: {entry.target_user_code}
                            </div>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3.5 align-top font-mono text-[11px] text-iidrc-navy/70">
                          <div title={entry.entry_hash}>
                            Hash: {entry.entry_hash.slice(0, 12)}…
                          </div>
                          <div className="text-[10px] text-iidrc-navy/50">
                            IP: {entry.ip_address || "—"}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3.5 text-right align-top">
                          {entry.details ? (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : entry.id)
                              }
                              className="inline-flex items-center gap-1 rounded border border-iidrc-gold/60 bg-iidrc-navy px-2 py-1 text-[11px] font-bold text-iidrc-gold"
                            >
                              <span>JSON</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3 w-3" />
                              ) : (
                                <ChevronDown className="h-3 w-3" />
                              )}
                            </button>
                          ) : (
                            <span className="text-iidrc-navy/40">—</span>
                          )}
                        </td>
                      </tr>

                      {isExpanded && entry.details && (
                        <tr className="bg-iidrc-navy text-iidrc-ivory">
                          <td colSpan={6} className="p-4">
                            <div className="mb-1.5 flex flex-wrap justify-between gap-2 font-mono text-[11px] text-iidrc-gold">
                              <span>PREV: {entry.prev_hash}</span>
                              <span>ENTRY: {entry.entry_hash}</span>
                            </div>
                            <pre className="overflow-x-auto rounded-lg border border-iidrc-gold/30 bg-iidrc-ivory/[0.05] p-3 font-mono text-xs text-iidrc-ivory">
                              {JSON.stringify(entry.details, null, 2)}
                            </pre>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}