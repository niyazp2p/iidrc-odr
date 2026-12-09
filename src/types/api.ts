export type UserRole = "SUPERADMIN" | "ADMIN" | "CASE_MANAGER";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "LOCKED" | "PENDING_RESET";

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "CONVERTED"
  | "CLOSED";

export type CaseCategory =
  | "ARBITRATION"
  | "MEDIATION"
  | "CONCILIATION"
  | "NEGOTIATION"
  | "MSME_COMMERCIAL";

export type CaseStatus =
  | "INTAKE"
  | "NOTICE_ISSUED"
  | "NEUTRAL_ASSIGNED"
  | "HEARING_IN_PROGRESS"
  | "AWARD_OR_SETTLEMENT"
  | "CLOSED";

export type CaseManagerRoleType = "PRIMARY" | "CO_MANAGER";
export type ManagerAssignmentAction = "ADDED" | "ROLE_UPDATED" | "REMOVED";

export type ResetRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CONSUMED"
  | "EXPIRED";

export type AuditSeverity = "INFO" | "WARNING" | "CRITICAL";

// ==========================================
// AUTHENTICATION & SESSIONS
// ==========================================
export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface UserProfileBrief {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  permissions: string[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  session_id: string;
  user: UserProfileBrief;
}

export interface ForgotPasswordRequestPayload {
  identifier: string;
  reason?: string | null;
}

export interface PasswordResetConfirmPayload {
  token: string;
  new_password: string;
}

export interface ResetTicketDecisionPayload {
  reviewer_notes?: string | null;
}

export interface PasswordResetTicketOut {
  id: string;
  ticket_code: string;
  user_uuid: string;
  user_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: ResetRequestStatus;
  requester_reason: string | null;
  requester_ip: string | null;
  reviewer_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
  token_expires_at: string | null;
}

export interface ActiveSessionOut {
  id: string;
  session_id: string;
  user_uuid: string;
  user_id: string;
  full_name: string;
  role: UserRole;
  ip_address: string | null;
  user_agent: string | null;
  is_active: boolean;
  created_at: string;
  last_active_at: string;
  expires_at: string;
}

export interface ForceLogoutPayload {
  reason: string;
}

// ==========================================
// USERS & RBAC
// ==========================================
export interface UserOut {
  id: string;
  user_id: string;
  previous_user_ids: string[];
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  token_version: number;
  last_login_at: string | null;
  last_login_ip: string | null;
  created_at: string;
  effective_permissions: string[];
}

export interface UserCreatePayload {
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  password: string;
  role: UserRole;
}

export interface UserUpdatePayload {
  full_name?: string;
  phone?: string | null;
  status?: UserStatus;
}

export interface UserRoleChangePayload {
  role: UserRole;
  reason: string;
}

export interface UserRoleChangeResponse {
  message: string;
  old_user_id: string;
  new_user_id: string;
  old_role: UserRole;
  new_role: UserRole;
  allotted_temporary_password: string;
  user: UserOut;
}

export interface PermissionOverrideItem {
  permission_key: string;
  is_granted: boolean;
}

export interface UserPermissionsUpdatePayload {
  overrides: PermissionOverrideItem[];
}

// ==========================================
// LEADS & CASES
// ==========================================
export interface LeadCreatePublic {
  name: string;
  phone: string;
  email: string;
  state: string;
  landmark: string;
  pincode: string;
  message: string;
  topic?: string | null;
  website?: string | null;
}

export interface LeadOut {
  id: string;
  lead_code: string;
  full_name: string;
  phone: string;
  email: string;
  state: string;
  landmark: string | null;
  pincode: string;
  dispute_path: string | null;
  message: string;
  status: LeadStatus;
  internal_notes: string | null;
  assigned_to_id: string | null;
  converted_case_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadUpdatePayload {
  status?: LeadStatus;
  internal_notes?: string;
  assigned_to_id?: string | null;
}

export interface LeadConvertToCasePayload {
  title: string;
  category: CaseCategory;
  respondent_name?: string;
  respondent_email?: string;
  respondent_phone?: string;
  claim_amount?: number;
  primary_manager_id: string;
}

export interface LeadConvertResponse {
  message: string;
  case_id: string;
  case_number: string;
  assigned_manager: string;
}

export interface CaseManagerBrief {
  manager_id: string;
  user_id: string;
  full_name: string;
  email: string;
  assignment_role: CaseManagerRoleType;
  assigned_by_code: string | null;
  assigned_at: string;
}

export interface CaseOut {
  id: string;
  case_number: string;
  title: string;
  category: CaseCategory;
  status: CaseStatus;
  claimant_name: string;
  claimant_email: string;
  claimant_phone: string | null;
  respondent_name: string | null;
  respondent_email: string | null;
  respondent_phone: string | null;
  claim_amount: number | null;
  summary: string | null;
  origin_lead_id: string | null;
  created_at: string;
  updated_at: string;
  active_managers: CaseManagerBrief[];
}

export interface CaseCreatePayload {
  title: string;
  category: CaseCategory;
  claimant_name: string;
  claimant_email: string;
  claimant_phone?: string;
  respondent_name?: string;
  respondent_email?: string;
  respondent_phone?: string;
  claim_amount?: number;
  summary?: string;
  primary_manager_id?: string | null;
}

export interface CaseUpdatePayload {
  title?: string;
  status?: CaseStatus;
  respondent_name?: string;
  respondent_email?: string;
  respondent_phone?: string;
  claim_amount?: number;
  summary?: string;
}

export interface AssignCaseManagerPayload {
  manager_id: string;
  assignment_role: CaseManagerRoleType;
  reason: string;
}

export interface RemoveCaseManagerPayload {
  reason: string;
}

export interface CaseManagerHistoryOut {
  id: string;
  manager_id: string | null;
  manager_user_code: string;
  manager_name: string;
  action: ManagerAssignmentAction;
  assignment_role: CaseManagerRoleType;
  reason: string | null;
  performed_by_user_code: string | null;
  created_at: string;
}

// ==========================================
// AUDIT LOGS
// ==========================================
export interface AuditLogOut {
  id: string;
  event_type: string;
  severity: AuditSeverity;
  actor_user_code: string | null;
  actor_role: string | null;
  target_user_code: string | null;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  details: Record<string, unknown> | null;
  prev_hash: string;
  entry_hash: string;
  created_at: string;
}

export interface AuditChainVerifyResponse {
  valid: boolean;
  checked_entries?: number;
  total_checked?: number;
  broken_at_id?: string | null;
  message?: string;
}