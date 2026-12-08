"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Image, FileText, Smartphone, LogOut,
  ChevronDown, ChevronRight, FileSearch, Settings, UserCog,
  Users, ShieldCheck, PanelLeftClose, PanelLeftOpen,
  Shield, ShieldAlert, Gauge, Sliders, ListChecks, Lock
} from "lucide-react";
import Cookies from "js-cookie";
import api from "@/lib/api";
import { canAccessRoute, ROLE_LABELS, normalizeRole } from "@/lib/rbac";

function SidebarContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [username, setUsername] = useState("Administrator");
  const [role, setRole] = useState("SUPER_ADMIN");
  const [collapsed, setCollapsed] = useState(false);
  const [auditOpen, setAuditOpen] = useState(pathname.startsWith("/admin/audit-logs"));
  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/pengaturan-akun") ||
      pathname.startsWith("/admin/users") ||
      pathname.startsWith("/manajemen-role")
  );
  const [fdsOpen, setFdsOpen] = useState(pathname.startsWith("/fds"));

  useEffect(() => {
    setUsername(Cookies.get("cms_username") ?? "Administrator");
    setRole(Cookies.get("cms_role") ?? "SUPER_ADMIN");
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore
    }
    Cookies.remove("cms_token");
    Cookies.remove("cms_role");
    Cookies.remove("cms_username");
    router.push("/login");
  };

  const mainItems = [
    { href: "/cms/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/cms/banners", label: "Manajemen Carousel", icon: Image },
    { href: "/cms/terms", label: "Manajemen Syarat & Ketentuan", icon: FileText },
    { href: "/cms/devices", label: "Manajemen Perangkat", icon: Smartphone },
  ].filter((item) => canAccessRoute(role, item.href));

  const auditItems = [
    { href: "/admin/audit-logs?type=cms", matchType: "cms", label: "CMS" },
    { href: "/admin/audit-logs?type=mobile", matchType: "mobile", label: "Mobile Banking" },
  ];

  const settingsItems = [
    { href: "/pengaturan-akun", label: "Akun", icon: UserCog },
    { href: "/admin/users", label: "Manajemen User CMS", icon: Users },
    { href: "/manajemen-role", label: "Manajemen Role & Permission", icon: ShieldCheck },
  ].filter((item) => canAccessRoute(role, item.href));

  const fdsItems = [
    { href: "/fds/dashboard", label: "Dashboard FDS", icon: Shield },
    { href: "/fds/alerts", label: "Alert & Investigasi", icon: ShieldAlert },
    { href: "/fds/risk-scores", label: "Skor Risiko Nasabah", icon: Gauge },
    { href: "/fds/parameters", label: "Parameter Global", icon: Sliders },
    { href: "/fds/rules", label: "Aturan Keamanan Transaksi", icon: ListChecks },
    { href: "/fds/blocked-accounts", label: "Akun Terblokir", icon: Lock },
    { href: "/fds/blacklist", label: "Daftar Hitam Rekening", icon: ShieldAlert },
    { href: "/fds/audit-logs", label: "Audit Logs FDS", icon: FileSearch },
  ].filter((item) => canAccessRoute(role, item.href));

  const currentAuditType = searchParams.get("type") || "cms";

  return (
    <aside
      className={cn(
        "h-screen bg-white border-r border-gray-200 flex flex-col flex-shrink-0 sticky top-0 transition-all duration-200",
        collapsed ? "w-[74px]" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/images/top-logo.png"
            alt="TOP Mobile Banking"
            className="w-8 h-8 object-contain flex-shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-gray-900 font-bold text-sm leading-tight truncate">
                TOP Mobile Banking
              </p>
              <p className="text-gray-400 text-[11px] truncate">Content Management</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Buka sidebar" : "Tutup sidebar"}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
            Menu Utama
          </p>
        )}

        {mainItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all",
                active
                  ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                  : "text-gray-600 font-medium hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              <item.icon
                size={18}
                className={cn("flex-shrink-0", active ? "text-[#990000]" : "text-gray-400")}
              />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            </Link>
          );
        })}

        {/* Audit Trail Dropdown */}
        {canAccessRoute(role, "/admin/audit-logs") && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => (collapsed ? router.push("/admin/audit-logs?type=cms") : setAuditOpen(!auditOpen))}
              title={collapsed ? "Audit Trail" : undefined}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all",
                pathname.startsWith("/admin/audit-logs")
                  ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                  : "text-gray-600 font-medium hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              <FileSearch
                size={18}
                className={cn(
                  "flex-shrink-0",
                  pathname.startsWith("/admin/audit-logs") ? "text-[#990000]" : "text-gray-400"
                )}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left truncate">Audit Trail</span>
                  {auditOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </>
              )}
            </button>
            {!collapsed && auditOpen && (
              <div className="mt-1 ml-6 pl-3 border-l border-gray-200 space-y-1">
                {auditItems.map((sub) => {
                  const subActive =
                    pathname.startsWith("/admin/audit-logs") && currentAuditType === sub.matchType;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={cn(
                        "block px-3 py-2 rounded-lg text-[13px] transition-all",
                        subActive
                          ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      {sub.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pengaturan Dropdown */}
        {settingsItems.length > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                collapsed ? router.push("/pengaturan-akun") : setSettingsOpen(!settingsOpen)
              }
              title={collapsed ? "Pengaturan" : undefined}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all",
                pathname.startsWith("/pengaturan-akun") ||
                  pathname.startsWith("/admin/users") ||
                  pathname.startsWith("/manajemen-role")
                  ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                  : "text-gray-600 font-medium hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              <Settings
                size={18}
                className={cn(
                  "flex-shrink-0",
                  pathname.startsWith("/pengaturan-akun") ||
                    pathname.startsWith("/admin/users") ||
                    pathname.startsWith("/manajemen-role")
                    ? "text-[#990000]"
                    : "text-gray-400"
                )}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left truncate">Pengaturan</span>
                  {settingsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </>
              )}
            </button>
            {!collapsed && settingsOpen && (
              <div className="mt-1 ml-6 pl-3 border-l border-gray-200 space-y-1">
                {settingsItems.map((sub) => {
                  const subActive = pathname === sub.href || pathname.startsWith(sub.href + "/");
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={cn(
                        "block px-3 py-2 rounded-lg text-[13px] transition-all truncate",
                        subActive
                          ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      {sub.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Menu FDS Dropdown */}
        {fdsItems.length > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => (collapsed ? router.push("/fds/dashboard") : setFdsOpen(!fdsOpen))}
              title={collapsed ? "Menu FDS" : undefined}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all",
                pathname.startsWith("/fds")
                  ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                  : "text-gray-600 font-medium hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              <Shield
                size={18}
                className={cn(
                  "flex-shrink-0",
                  pathname.startsWith("/fds") ? "text-[#990000]" : "text-gray-400"
                )}
              />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left truncate">Menu FDS</span>
                  {fdsOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </>
              )}
            </button>
            {!collapsed && fdsOpen && (
              <div className="mt-1 ml-6 pl-3 border-l border-gray-200 space-y-1">
                {fdsItems.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "block px-3 py-2 rounded-lg text-[13px] transition-all truncate",
                        active
                          ? "bg-[#FDF2F2] text-[#990000] font-semibold"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Footer User & Logout */}
      <div className="p-3 border-t border-gray-100">
        <div className={cn("flex items-center gap-2.5 px-2 py-2", collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-full bg-[#990000] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {username[0]?.toUpperCase() ?? "A"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-gray-900 text-xs font-semibold truncate">{username}</p>
              <p className="text-gray-400 text-[11px] truncate">
                {ROLE_LABELS[normalizeRole(role)]}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="p-1.5 rounded-lg text-[#990000] hover:bg-[#FDF2F2] transition-colors flex-shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default function Sidebar() {
  return (
    <Suspense fallback={<aside className="w-64 h-screen bg-white border-r border-gray-200 flex-shrink-0" />}>
      <SidebarContent />
    </Suspense>
  );
}
