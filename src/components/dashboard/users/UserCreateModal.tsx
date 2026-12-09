"use client";

import React, { useState } from "react";
import { X, Loader2, Check, Eye, EyeOff } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { UserCreatePayload, UserOut, UserRole } from "@/types/api";
import { STRONG_PASSWORD_CHECKS } from "./userHelpers";

interface UserCreateModalProps {
  isOpen: boolean;
  isSuperAdmin: boolean;
  onClose: () => void;
  onCreated: (newUser: UserOut) => void;
}

export function UserCreateModal({
  isOpen,
  isSuperAdmin,
  onClose,
  onCreated,
}: UserCreateModalProps) {
  const [role, setRole] = useState<UserRole>("CASE_MANAGER");
  const [customUserId, setCustomUserId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const validPw = STRONG_PASSWORD_CHECKS.every((c) => c.test(password));
    if (!validPw) {
      setError("Password must satisfy all 5 corporate security requirements.");
      return;
    }

    setCreating(true);
    try {
      const payload: UserCreatePayload = {
        role,
        user_id: customUserId.trim().toUpperCase() || null,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
      };

      const created = await apiFetch<UserOut>("/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      onCreated(created);
      setCustomUserId("");
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Failed to provision staff account."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-iidrc-navy/65 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-iidrc-gold bg-iidrc-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-navy px-6 py-4 text-iidrc-ivory">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-iidrc-gold">
              Identity Provisioning
            </span>
            <h2 className="font-serif text-lg font-bold">
              Create Back-Office Staff Account
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-iidrc-gold bg-iidrc-navy p-3 text-xs text-iidrc-ivory">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Assigned Role <span className="text-iidrc-gold">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
              >
                <option value="CASE_MANAGER">CASE MANAGER</option>
                {isSuperAdmin && <option value="ADMIN">OPERATIONS ADMIN</option>}
                {isSuperAdmin && <option value="SUPERADMIN">SUPERADMIN</option>}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Corporate ID (Auto if blank)
              </label>
              <input
                type="text"
                placeholder="e.g., IIDRC-CM-002"
                value={customUserId}
                onChange={(e) => setCustomUserId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 font-mono text-sm uppercase text-iidrc-navy"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              Full Name <span className="text-iidrc-gold">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Meera Krishnan"
              className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Corporate Email <span className="text-iidrc-gold">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="meera@iidrc.org"
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1 w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3.5 py-2.5 text-sm text-iidrc-navy"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-iidrc-navy">
              Initial Password <span className="text-iidrc-gold">*</span>
            </label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory py-2.5 pl-3.5 pr-10 text-sm text-iidrc-navy"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-iidrc-navy/60"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-1 rounded-lg border border-iidrc-gold/35 bg-iidrc-navy/[0.03] p-2.5 text-[11px] sm:grid-cols-2">
              {STRONG_PASSWORD_CHECKS.map((chk) => {
                const ok = chk.test(password);
                return (
                  <span
                    key={chk.id}
                    className={`flex items-center gap-1.5 ${
                      ok ? "font-bold text-iidrc-navy" : "text-iidrc-navy/55"
                    }`}
                  >
                    <Check
                      className={`h-3 w-3 ${
                        ok ? "text-iidrc-gold" : "text-iidrc-navy/30"
                      }`}
                    />
                    {chk.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-iidrc-gold/35 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-iidrc-navy/25 px-4 py-2 text-xs font-bold text-iidrc-navy"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-lg bg-iidrc-gold px-5 py-2 text-xs font-bold text-iidrc-navy shadow-sm disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Provision Account</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}