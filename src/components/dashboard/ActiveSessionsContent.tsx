"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  MonitorSmartphone,
  Trash2,
  LogOut,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { ActiveSessionOut, ForceLogoutPayload } from "@/types/api";

export function ActiveSessionsContent() {
  const [sessions, setSessions] = useState<ActiveSessionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<ActiveSessionOut[]>(
        "/admin/overrides/sessions"
      );
      setSessions(data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to load active sessions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const handleRevokeSession = async (sessionId: string) => {
    setError("");
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/overrides/sessions/${sessionId}`,
        { method: "DELETE" }
      );
      setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
      showToast(res.message);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to revoke session."
      );
    }
  };

  const handleForceLogoutAll = async (userUuid: string, userCode: string) => {
    setError("");
    try {
      const res = await apiFetch<{ message: string }>(
        `/admin/overrides/users/${userUuid}/force-logout`,
        {
          method: "POST",
          body: JSON.stringify({
            reason: `Emergency force-logout of all ${userCode} sessions`,
          } satisfies ForceLogoutPayload),
        }
      );
      setSessions((prev) => prev.filter((s) => s.user_uuid !== userUuid));
      showToast(res.message);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Force-logout failed."
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-iidrc-gold">
            Redis &amp; PostgreSQL Session Registry
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold text-iidrc-navy sm:text-3xl">
            Active Staff Sessions &amp; Overrides
          </h1>
        </div>

        <button
          type="button"
          onClick={loadSessions}
          className="inline-flex items-center gap-1.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-2.5 text-xs font-bold text-iidrc-gold hover:bg-iidrc-gold hover:text-iidrc-navy"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Live Sessions</span>
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2.5 rounded-xl border border-iidrc-gold bg-iidrc-navy px-4 py-3 text-xs font-bold text-iidrc-gold">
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
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-iidrc-gold/45 bg-iidrc-ivory p-12 text-center">
          <MonitorSmartphone className="mx-auto h-8 w-8 text-iidrc-gold" />
          <p className="mt-3 font-serif text-lg font-bold text-iidrc-navy">
            No active sessions found
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-iidrc-gold/55 bg-iidrc-ivory shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-iidrc-gold/40 bg-iidrc-navy text-[11px] font-bold uppercase tracking-[0.12em] text-iidrc-gold">
                  <th className="px-4 py-3.5">Officer</th>
                  <th className="px-4 py-3.5">Session ID &amp; IP</th>
                  <th className="px-4 py-3.5">Client Device</th>
                  <th className="px-4 py-3.5">Last Active</th>
                  <th className="px-4 py-3.5 text-right">Override Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-iidrc-navy/10 text-sm">
                {sessions.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors hover:bg-iidrc-navy/[0.03]"
                  >
                    <td className="whitespace-nowrap px-4 py-4 align-top">
                      <span className="rounded bg-iidrc-navy px-2 py-0.5 font-mono text-xs font-bold text-iidrc-gold">
                        {s.user_id}
                      </span>
                      <div className="mt-1 font-bold text-iidrc-navy">
                        {s.full_name}
                      </div>
                      <div className="text-[11px] text-iidrc-navy/65">
                        {s.role}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top font-mono text-xs">
                      <div className="text-iidrc-navy">
                        {s.session_id.slice(0, 14)}…
                      </div>
                      <div className="mt-0.5 text-iidrc-navy/65">
                        IP: {s.ip_address || "Unknown"}
                      </div>
                    </td>

                    <td className="max-w-xs px-4 py-4 align-top text-xs text-iidrc-navy/75">
                      <span className="line-clamp-2">
                        {s.user_agent || "Standard HTTP Client"}
                      </span>
                    </td>

                    <td className="tabular-nums whitespace-nowrap px-4 py-4 align-top text-xs text-iidrc-navy/75">
                      {new Date(s.last_active_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(s.session_id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-2.5 py-1.5 text-xs font-bold text-iidrc-navy hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-gold"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Revoke</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleForceLogoutAll(s.user_uuid, s.user_id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-iidrc-gold px-2.5 py-1.5 text-xs font-bold text-iidrc-navy"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Purge All</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}