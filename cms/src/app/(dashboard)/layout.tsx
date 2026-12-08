"use client";
import { useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { ShieldAlert } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import api from "@/lib/api";
import { canAccessRoute, getLandingRoute } from "@/lib/rbac";

const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 menit (PRD BO-AUTH-03)

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [role, setRole] = useState<string>("");

  const performLogout = useCallback(async (reason?: string) => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore
    }
    Cookies.remove("cms_token");
    Cookies.remove("cms_role");
    Cookies.remove("cms_username");
    if (reason) toast.warning(reason);
    router.replace("/login");
  }, [router]);

  // Route Guard (PRD v2.0 RBAC Matrix)
  useEffect(() => {
    const token = Cookies.get("cms_token");
    const userRole = Cookies.get("cms_role") || "";
    if (!token) {
      router.replace("/login");
      return;
    }
    setRole(userRole);
    setAuthorized(canAccessRoute(userRole, pathname));
  }, [pathname, router]);

  // Inactivity Auto-Logout Timer (15 menit)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        performLogout("Sesi berakhir otomatis karena tidak ada aktivitas selama 15 menit");
      }, IDLE_TIMEOUT_MS);
    };

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [performLogout]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {authorized === false ? (
            <div className="h-full flex items-center justify-center p-6">
              <div className="card max-w-md w-full text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center">
                  <ShieldAlert size={28} className="text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">403 — Akses Ditolak</h2>
                <p className="text-sm text-gray-500">
                  Peran Anda (<strong>{role || "UNKNOWN"}</strong>) tidak memiliki izin untuk mengakses halaman{" "}
                  <code>{pathname}</code> sesuai kebijakan Segregation of Duties.
                </p>
                <button
                  onClick={() => router.push(getLandingRoute(role))}
                  className="btn-primary w-full"
                >
                  Kembali ke Ruang Kerja Saya
                </button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
