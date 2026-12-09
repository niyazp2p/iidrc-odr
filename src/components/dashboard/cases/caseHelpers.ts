import type { CaseCategory, CaseOut, CaseStatus } from "@/types/api";

export const CASE_STATUS_TABS: Array<{
  label: string;
  value: CaseStatus | "ALL";
}> = [
  { label: "All Cases", value: "ALL" },
  { label: "Intake", value: "INTAKE" },
  { label: "Notice Issued", value: "NOTICE_ISSUED" },
  { label: "Neutral Assigned", value: "NEUTRAL_ASSIGNED" },
  { label: "Hearing", value: "HEARING_IN_PROGRESS" },
  { label: "Award / Settlement", value: "AWARD_OR_SETTLEMENT" },
  { label: "Closed", value: "CLOSED" },
];

export const ALL_CASE_STATUSES: CaseStatus[] = [
  "INTAKE",
  "NOTICE_ISSUED",
  "NEUTRAL_ASSIGNED",
  "HEARING_IN_PROGRESS",
  "AWARD_OR_SETTLEMENT",
  "CLOSED",
];

export const CASE_CATEGORY_OPTIONS: Array<{
  label: string;
  value: CaseCategory;
}> = [
  { label: "Online Arbitration", value: "ARBITRATION" },
  { label: "Online Mediation", value: "MEDIATION" },
  { label: "Online Conciliation", value: "CONCILIATION" },
  { label: "Online Negotiation", value: "NEGOTIATION" },
  { label: "MSME & Commercial Recovery", value: "MSME_COMMERCIAL" },
];

export function formatCaseStatusLabel(status: CaseStatus): string {
  return status.replace(/_/g, " ");
}

export function formatCaseCategoryLabel(category: CaseCategory): string {
  return category.replace(/_/g, " ");
}

export function getCaseStatusBadgeClass(status: CaseStatus): string {
  switch (status) {
    case "AWARD_OR_SETTLEMENT":
      return "border-iidrc-gold bg-iidrc-navy text-iidrc-gold";
    case "HEARING_IN_PROGRESS":
    case "NEUTRAL_ASSIGNED":
      return "border-iidrc-gold bg-iidrc-gold/25 text-iidrc-navy";
    case "NOTICE_ISSUED":
      return "border-iidrc-navy/30 bg-iidrc-navy/10 text-iidrc-navy";
    case "CLOSED":
      return "border-iidrc-navy/20 bg-iidrc-ivory text-iidrc-navy/60";
    case "INTAKE":
    default:
      return "border-iidrc-gold/70 bg-iidrc-gold/15 text-iidrc-navy";
  }
}

/**
 * RFC-4180 compliant cell escaper with CSV formula-injection protection.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r\n|\r|\n/g, " ").trim();
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportCasesToCsv(
  cases: CaseOut[],
  filenamePrefix = "iidrc-cases"
): void {
  if (cases.length === 0) return;

  const headers = [
    "Case Number",
    "Case Title",
    "Resolution Category",
    "Procedural Stage",
    "Claimant Name",
    "Claimant Email",
    "Claimant Phone",
    "Respondent Name",
    "Respondent Email",
    "Respondent Phone",
    "Claim Amount (INR)",
    "Primary Case Manager",
    "Co-Managers",
    "Dispute Summary",
    "Registered At (IST)",
    "Last Updated (IST)",
  ];

  const rows = cases.map((c) => {
    const primaryMgr = c.active_managers.find(
      (m) => m.assignment_role === "PRIMARY"
    );
    const coManagers = c.active_managers
      .filter((m) => m.assignment_role === "CO_MANAGER")
      .map((m) => `${m.user_id} (${m.full_name})`)
      .join("; ");

    const primaryLabel = primaryMgr
      ? `${primaryMgr.user_id} (${primaryMgr.full_name})`
      : "Unassigned";

    const formattedClaim =
      c.claim_amount !== null && c.claim_amount !== undefined
        ? c.claim_amount.toFixed(2)
        : "";

    const createdIst = new Date(c.created_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const updatedIst = new Date(c.updated_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    return [
      escapeCsvCell(c.case_number),
      escapeCsvCell(c.title),
      escapeCsvCell(formatCaseCategoryLabel(c.category)),
      escapeCsvCell(formatCaseStatusLabel(c.status)),
      escapeCsvCell(c.claimant_name),
      escapeCsvCell(c.claimant_email),
      escapeCsvCell(c.claimant_phone || ""),
      escapeCsvCell(c.respondent_name || ""),
      escapeCsvCell(c.respondent_email || ""),
      escapeCsvCell(c.respondent_phone || ""),
      escapeCsvCell(formattedClaim),
      escapeCsvCell(primaryLabel),
      escapeCsvCell(coManagers || "None"),
      escapeCsvCell(c.summary || ""),
      escapeCsvCell(createdIst),
      escapeCsvCell(updatedIst),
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