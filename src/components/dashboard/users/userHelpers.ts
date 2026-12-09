import type { UserOut, UserRole, UserStatus } from "@/types/api";

export const RBAC_PERMISSION_GROUPS: Array<{
  group: string;
  items: Array<{ key: string; label: string }>;
}> = [
  {
    group: "User & Identity Governance",
    items: [
      { key: "users:read", label: "View Staff Directory" },
      { key: "users:create_cm", label: "Provision Case Managers" },
      { key: "users:create_admin", label: "Provision Admins" },
      { key: "users:update", label: "Edit Profile & Account Status" },
      { key: "users:change_role", label: "Rotate Roles & Corporate IDs" },
      { key: "users:manage_permissions", label: "Grant/Revoke Overrides" },
    ],
  },
  {
    group: "Leads & Secretariat Intake",
    items: [
      { key: "leads:read_all", label: "View All Secretariat Leads" },
      { key: "leads:read_assigned", label: "View Assigned Leads Only" },
      { key: "leads:update", label: "Triage Leads & Add Notes" },
      { key: "leads:convert", label: "Convert Leads into Cases" },
    ],
  },
  {
    group: "Cases & Manager Assignments",
    items: [
      { key: "cases:read_all", label: "View All ODR Cases" },
      { key: "cases:read_assigned", label: "View Assigned Cases Only" },
      { key: "cases:create", label: "Register Direct ODR Cases" },
      { key: "cases:manage", label: "Update Case Stages & Dossier" },
      { key: "cases:assign_manager", label: "Assign / Remove Case Managers" },
    ],
  },
  {
    group: "Security, Sessions & Audit",
    items: [
      { key: "auth:approve_reset", label: "Approve/Reject Password Resets" },
      { key: "auth:force_logout", label: "Force-Logout Staff Devices" },
      { key: "auth:view_sessions", label: "Inspect Active Sessions" },
      { key: "audit:read", label: "Inspect SHA-256 Audit Ledger" },
    ],
  },
];

export const STRONG_PASSWORD_CHECKS = [
  {
    id: "len",
    label: "10–128 characters",
    test: (pw: string) => pw.length >= 10 && pw.length <= 128,
  },
  {
    id: "upper",
    label: "1 uppercase letter (A–Z)",
    test: (pw: string) => /[A-Z]/.test(pw),
  },
  {
    id: "lower",
    label: "1 lowercase letter (a–z)",
    test: (pw: string) => /[a-z]/.test(pw),
  },
  {
    id: "digit",
    label: "1 digit (0–9)",
    test: (pw: string) => /\d/.test(pw),
  },
  {
    id: "special",
    label: "1 special character (@$!%*?&#^()_-+=)",
    test: (pw: string) => /[@$!%*?&#^()_\-+=]/.test(pw),
  },
];

export function getUserStatusBadgeClass(status: UserStatus): string {
  switch (status) {
    case "ACTIVE":
      return "border-iidrc-gold/70 bg-iidrc-gold/15 text-iidrc-navy";
    case "PENDING_RESET":
      return "border-iidrc-gold bg-iidrc-gold/30 text-iidrc-navy";
    case "LOCKED":
    case "SUSPENDED":
      return "border-iidrc-gold bg-iidrc-navy text-iidrc-gold";
    default:
      return "border-iidrc-navy/25 bg-iidrc-ivory text-iidrc-navy";
  }
}

export function formatRoleLabel(role: UserRole): string {
  return role.replace("_", " ");
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r\n|\r|\n/g, " ").trim();
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportUsersToCsv(
  users: UserOut[],
  filenamePrefix = "iidrc-staff-directory"
): void {
  if (users.length === 0) return;

  const headers = [
    "Active User ID",
    "Archived Previous IDs",
    "Full Name",
    "Email Address",
    "Phone",
    "RBAC Role",
    "Account Status",
    "Token Version",
    "Effective Permissions",
    "Last Login (IST)",
    "Last Login IP",
    "Provisioned At (IST)",
  ];

  const rows = users.map((u) => {
    const lastLoginIst = u.last_login_at
      ? new Date(u.last_login_at).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Never";

    const createdIst = new Date(u.created_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    return [
      escapeCsvCell(u.user_id),
      escapeCsvCell(
        u.previous_user_ids.length > 0 ? u.previous_user_ids.join("; ") : "None"
      ),
      escapeCsvCell(u.full_name),
      escapeCsvCell(u.email),
      escapeCsvCell(u.phone || ""),
      escapeCsvCell(formatRoleLabel(u.role)),
      escapeCsvCell(u.status),
      escapeCsvCell(u.token_version),
      escapeCsvCell(u.effective_permissions.join("; ")),
      escapeCsvCell(lastLoginIst),
      escapeCsvCell(u.last_login_ip || ""),
      escapeCsvCell(createdIst),
    ].join(",");
  });

  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filenamePrefix}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}