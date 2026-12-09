import type { CaseCategory, LeadOut, LeadStatus, UserOut } from "@/types/api";

export const LEAD_STATUS_TABS: Array<{
  label: string;
  value: LeadStatus | "ALL";
}> = [
  { label: "All Inquiries", value: "ALL" },
  { label: "New", value: "NEW" },
  { label: "Contacted", value: "CONTACTED" },
  { label: "Qualified", value: "QUALIFIED" },
  { label: "Converted", value: "CONVERTED" },
  { label: "Closed", value: "CLOSED" },
];

export const CASE_CATEGORIES: Array<{ label: string; value: CaseCategory }> = [
  { label: "Online Arbitration", value: "ARBITRATION" },
  { label: "Online Mediation", value: "MEDIATION" },
  { label: "Online Conciliation", value: "CONCILIATION" },
  { label: "Online Negotiation", value: "NEGOTIATION" },
  { label: "MSME & Commercial Recovery", value: "MSME_COMMERCIAL" },
];

export function inferCategoryFromTopic(topic: string | null): CaseCategory {
  if (!topic) return "ARBITRATION";
  const lower = topic.toLowerCase();
  if (lower.includes("mediation")) return "MEDIATION";
  if (lower.includes("conciliation")) return "CONCILIATION";
  if (lower.includes("negotiation")) return "NEGOTIATION";
  if (lower.includes("msme") || lower.includes("commercial")) {
    return "MSME_COMMERCIAL";
  }
  return "ARBITRATION";
}

export function getLeadStatusBadgeClass(status: LeadStatus): string {
  switch (status) {
    case "CONVERTED":
      return "border-iidrc-gold bg-iidrc-navy text-iidrc-gold";
    case "QUALIFIED":
      return "border-iidrc-gold bg-iidrc-gold/25 text-iidrc-navy";
    case "CONTACTED":
      return "border-iidrc-navy/30 bg-iidrc-navy/10 text-iidrc-navy";
    case "CLOSED":
      return "border-iidrc-navy/20 bg-iidrc-ivory text-iidrc-navy/60";
    case "NEW":
    default:
      return "border-iidrc-gold/70 bg-iidrc-gold/15 text-iidrc-navy";
  }
}

/**
 * Sanitizes and RFC-4180 escapes a cell value for clean Excel / Google Sheets import.
 * Neutralizes leading formula characters (=, +, -, @) to prevent CSV injection.
 */
function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r\n|\r|\n/g, " ").trim();
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportLeadsToCsv(
  leads: LeadOut[],
  staffUsers: UserOut[],
  filenamePrefix = "iidrc-leads"
): void {
  if (leads.length === 0) return;

  const staffLookup = new Map<string, string>(
    staffUsers.map((u) => [u.id, `${u.user_id} (${u.full_name})`])
  );

  const headers = [
    "Lead Code",
    "Full Name",
    "Mobile Number",
    "Email Address",
    "State / UT",
    "Nearest Landmark",
    "Pincode",
    "Dispute Path / Topic",
    "Pipeline Status",
    "Assigned Coordinator",
    "Converted Case ID",
    "Inquiry Message",
    "Internal Notes",
    "Submitted At (IST)",
    "Last Updated (IST)",
  ];

  const rows = leads.map((lead) => {
    const coordinatorLabel = lead.assigned_to_id
      ? staffLookup.get(lead.assigned_to_id) || lead.assigned_to_id
      : "Unassigned";

    const formattedPhone = lead.phone.startsWith("+")
      ? lead.phone
      : `+91 ${lead.phone}`;

    const submittedIst = new Date(lead.created_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    const updatedIst = new Date(lead.updated_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });

    return [
      escapeCsvCell(lead.lead_code),
      escapeCsvCell(lead.full_name),
      escapeCsvCell(formattedPhone),
      escapeCsvCell(lead.email),
      escapeCsvCell(lead.state),
      escapeCsvCell(lead.landmark || ""),
      escapeCsvCell(lead.pincode),
      escapeCsvCell(lead.dispute_path || "General Inquiry"),
      escapeCsvCell(lead.status),
      escapeCsvCell(coordinatorLabel),
      escapeCsvCell(lead.converted_case_id || ""),
      escapeCsvCell(lead.message),
      escapeCsvCell(lead.internal_notes || ""),
      escapeCsvCell(submittedIst),
      escapeCsvCell(updatedIst),
    ].join(",");
  });

  // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens UTF-8 characters cleanly
  const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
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