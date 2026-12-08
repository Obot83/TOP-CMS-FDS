export type BORole =
  | "SUPER_ADMIN"
  | "MARKETING_ADMIN"
  | "LEGAL_COMPLIANCE"
  | "FRAUD_ANALYST"
  | "CS_OFFICER"
  | "AUDITOR";

export const DEFAULT_LANDING_ROUTE: Record<BORole, string> = {
  SUPER_ADMIN: "/cms/dashboard",
  MARKETING_ADMIN: "/cms/banners",
  LEGAL_COMPLIANCE: "/cms/terms",
  FRAUD_ANALYST: "/fds/alerts",
  CS_OFFICER: "/cms/devices",
  AUDITOR: "/fds/audit-logs",
};

export const ROLE_LABELS: Record<BORole, string> = {
  SUPER_ADMIN: "Super Admin TI",
  MARKETING_ADMIN: "Marketing Admin",
  LEGAL_COMPLIANCE: "Legal & Compliance",
  FRAUD_ANALYST: "Fraud Analyst",
  CS_OFFICER: "CS Officer",
  AUDITOR: "Auditor Internal",
};

// Matriks Hak Akses (PRD v2.0 Section 3.2)
const ROUTE_PERMISSIONS: { prefix: string; roles: BORole[] }[] = [
  { prefix: "/cms/dashboard", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/banners", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/popups", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/terms", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/menus", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/devices", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/cms/faqs", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"] },

  { prefix: "/fds/dashboard", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/fds/alerts", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/fds/risk-scores", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"] },
  { prefix: "/fds/parameters", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"] },
  { prefix: "/fds/rules", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"] },
  { prefix: "/fds/blocked-accounts", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/fds/blacklist", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/fds/audit-logs", roles: ["SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"] },

  { prefix: "/admin/users", roles: ["SUPER_ADMIN", "AUDITOR"] },
  { prefix: "/admin/audit-logs", roles: ["SUPER_ADMIN", "AUDITOR"] },
  { prefix: "/pengaturan-akun", roles: ["SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"] },
  { prefix: "/manajemen-role", roles: ["SUPER_ADMIN", "AUDITOR"] },
];

export function normalizeRole(role?: string | null): BORole {
  const r = (role || "").toUpperCase().trim() as BORole;
  if (r in DEFAULT_LANDING_ROUTE) return r;
  return "SUPER_ADMIN";
}

export function getLandingRoute(role?: string | null): string {
  return DEFAULT_LANDING_ROUTE[normalizeRole(role)];
}

export function canAccessRoute(role: string | undefined | null, pathname: string): boolean {
  const normalized = normalizeRole(role);
  const match = ROUTE_PERMISSIONS.find((p) => pathname === p.prefix || pathname.startsWith(p.prefix + "/"));
  if (!match) return true;
  return match.roles.includes(normalized);
}
