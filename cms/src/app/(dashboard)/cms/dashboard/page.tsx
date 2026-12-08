"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Image, CheckCircle2, XCircle, Clock, Plus, ArrowRight, Activity } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const { data: bannersRes } = useQuery({
    queryKey: ["dashboard-banners"],
    queryFn: () => api.get("/cms/banners?page=1&limit=100").then((r) => r.data),
  });

  const { data: logsRes } = useQuery({
    queryKey: ["dashboard-recent-logs"],
    queryFn: () => api.get("/admin/audit-logs?limit=5").then((r) => r.data),
  });

  const banners = bannersRes?.data ?? [];
  const totalBanner = bannersRes?.total ?? banners.length;
  const activeBanner = banners.filter((b: any) => b.is_active).length;
  const inactiveBanner = banners.filter((b: any) => !b.is_active).length;
  const latestBanner = banners[0]?.updated_at || banners[0]?.created_at;
  const recentLogs = logsRes?.data ?? [];

  const stats = [
    {
      label: "Total Banner",
      value: totalBanner,
      sub: "Banner terdaftar",
      icon: Image,
      iconBg: "bg-red-50 text-[#990000]",
    },
    {
      label: "Banner Aktif",
      value: activeBanner,
      sub: "Sedang ditampilkan",
      icon: CheckCircle2,
      iconBg: "bg-green-50 text-green-600",
    },
    {
      label: "Banner Nonaktif",
      value: inactiveBanner,
      sub: "Tidak ditampilkan",
      icon: XCircle,
      iconBg: "bg-gray-100 text-gray-500",
    },
    {
      label: "Terakhir Diperbarui",
      value: latestBanner ? formatDateTime(latestBanner).split(",")[0] : "—",
      sub: latestBanner ? formatDateTime(latestBanner) : "Belum ada pembaruan",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div>
      <Topbar
        title="Dashboard"
        subtitle="Selamat Datang di Dashboard TOP Mobile Banking"
      />

      <div className="p-6 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Selamat Datang di Dashboard TOP Mobile Banking
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Kelola konten promosi aplikasi TOP Mobile Banking dengan mudah.
            </p>
          </div>
          <Link
            href="/cms/banners"
            className="btn-primary inline-flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl flex-shrink-0"
          >
            <Plus size={16} /> Tambah Banner Baru
          </Link>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-start justify-between">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1.5 truncate">{s.value}</p>
                <p className="text-xs text-gray-400 mt-1 truncate">{s.sub}</p>
              </div>
              <div className={`p-2.5 rounded-xl flex-shrink-0 ${s.iconBg}`}>
                <s.icon size={20} />
              </div>
            </div>
          ))}
        </div>

        {/* Lower 2-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Aktivitas Terbaru */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Activity size={18} className="text-[#990000]" />
                  Aktivitas Terbaru
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pantau perubahan konten promosi terkini.
                </p>
              </div>
              <Link
                href="/admin/audit-logs?type=cms"
                className="text-xs font-semibold text-[#990000] hover:underline flex items-center gap-1"
              >
                Lihat Semua <ArrowRight size={13} />
              </Link>
            </div>

            {recentLogs.length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-400">
                Belum ada aktivitas terbaru tercatat.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentLogs.map((log: any) => (
                  <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {log.method} {log.url}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Oleh <span className="font-medium text-gray-600">{log.user_id || "System"}</span> · {formatDateTime(log.created_at)}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium flex-shrink-0 ${
                        String(log.status_code).startsWith("2")
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {String(log.status_code).startsWith("2") ? "Berhasil" : `HTTP ${log.status_code}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Aksi Cepat */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Aksi Cepat</h3>
              <p className="text-xs text-gray-500 mt-0.5 mb-5">
                Kelola konten dengan lebih cepat.
              </p>

              <div className="space-y-3">
                <Link
                  href="/cms/banners?add=1"
                  className="w-full btn-primary flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm"
                >
                  <Plus size={16} /> Tambah Banner Baru
                </Link>
                <Link
                  href="/cms/banners"
                  className="w-full btn-secondary flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm"
                >
                  <Image size={16} /> Kelola Carousel
                </Link>
                <Link
                  href="/cms/terms"
                  className="w-full btn-secondary flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm"
                >
                  Syarat & Ketentuan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
