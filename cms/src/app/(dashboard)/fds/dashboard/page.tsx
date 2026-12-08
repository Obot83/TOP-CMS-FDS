"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { ShieldAlert, Lock, Sliders, ListChecks } from "lucide-react";

export default function FDSDashboardPage() {
  const { data: openAlerts } = useQuery({ queryKey: ["fds-open-count"], queryFn: () => api.get("/fds/alerts?status=OPEN&limit=1") });
  const { data: blocked } = useQuery({ queryKey: ["fds-blocked-count"], queryFn: () => api.get("/fds/blocked-accounts") });
  const { data: params } = useQuery({ queryKey: ["fds-params-count"], queryFn: () => api.get("/fds/parameter-configs") });
  const { data: rules } = useQuery({ queryKey: ["fds-rules-count"], queryFn: () => api.get("/fds/rules") });

  const stats = [
    { icon: ShieldAlert, label: "Alert OPEN", value: openAlerts?.data?.total ?? 0, color: "bg-red-500", href: "/fds/alerts" },
    { icon: Lock, label: "Akun Diblokir", value: (blocked?.data?.data ?? []).filter((b: any) => !b.unblocked_at).length, color: "bg-amber-500", href: "/fds/blocked-accounts" },
    { icon: Sliders, label: "Parameter Global", value: params?.data?.data?.length ?? 0, color: "bg-blue-500", href: "/fds/parameters" },
    { icon: ListChecks, label: "Aturan Deteksi FDS", value: rules?.data?.data?.length ?? 0, color: "bg-emerald-500", href: "/fds/rules" },
  ];

  return (
    <div>
      <Topbar title="Dashboard FDS" subtitle="Pemantauan Kewaspadaan & Anti-Fraud Real-Time" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <a key={s.href} href={s.href} className="card flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className={`p-3 rounded-xl ${s.color}`}>
                <s.icon size={22} className="text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
