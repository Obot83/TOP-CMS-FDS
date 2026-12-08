"use client";
import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { FileSearch, Loader2, Download, Search, RotateCcw, Eye, X } from "lucide-react";
import { formatDateTime, cn } from "@/lib/utils";

function AuditLogsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get("type") === "mobile" ? "mobile" : "cms";

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [detailLog, setDetailLog] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: () => api.get("/admin/audit-logs").then((r) => r.data),
  });

  const logs = data?.data ?? [];

  const tabLogs = logs.filter((log: any) => {
    const isBO = String(log.url || "").includes("/api/v1/bo");
    return activeTab === "cms" ? isBO : !isBO;
  });

  const filtered = tabLogs.filter((log: any) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      String(log.user_id || "").toLowerCase().includes(q) ||
      String(log.url || "").toLowerCase().includes(q) ||
      String(log.ip_address || "").toLowerCase().includes(q);
    const matchMethod = methodFilter === "ALL" || log.method === methodFilter;
    const isOk = String(log.status_code || "").startsWith("2");
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "OK" && isOk) ||
      (statusFilter === "FAIL" && !isOk);
    return matchSearch && matchMethod && matchStatus;
  });

  const createCount = tabLogs.filter((l: any) => l.method === "POST").length;
  const updateCount = tabLogs.filter((l: any) => l.method === "PUT" || l.method === "PATCH").length;
  const deleteCount = tabLogs.filter((l: any) => l.method === "DELETE").length;

  const handleExportCsv = () => {
    const headers = ["ID", "Waktu", "User ID", "Method", "URL", "Status", "IP Address"];
    const rows = filtered.map((l: any) => [
      l.id,
      l.created_at,
      l.user_id || "-",
      l.method,
      l.url,
      l.status_code || "-",
      l.ip_address || "-",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-trail-${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <Topbar
        title={activeTab === "cms" ? "Audit Trail — CMS" : "Audit Trail — Mobile Banking"}
        subtitle={
          activeTab === "cms"
            ? "Pantau dan telusuri seluruh aktivitas administrator yang terjadi di dalam CMS TOP Mobile Banking."
            : "Log aktivitas API aplikasi Mobile Banking nasabah."
        }
      >
        <button
          onClick={handleExportCsv}
          className="btn-secondary flex items-center gap-2 text-xs rounded-xl"
        >
          <Download size={14} /> Export
        </button>
      </Topbar>

      <div className="p-6 space-y-6">
        {/* Mode Switcher */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => router.push("/admin/audit-logs?type=cms")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "cms"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            CMS
          </button>
          <button
            onClick={() => router.push("/admin/audit-logs?type=mobile")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "mobile"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            Mobile Banking
          </button>
        </div>

        {/* 4 Stat Cards (CMS) */}
        {activeTab === "cms" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Aktivitas", value: tabLogs.length },
              { label: "Aktivitas Create", value: createCount },
              { label: "Aktivitas Update", value: updateCount },
              { label: "Aktivitas Delete", value: deleteCount },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Table Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">
              {activeTab === "cms" ? "Riwayat Aktivitas" : "Log API"}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={activeTab === "cms" ? "Cari user atau endpoint..." : "Cari User ID atau URL..."}
                  className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 w-52"
                />
              </div>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Method</option>
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Status</option>
                <option value="OK">Berhasil</option>
                <option value="FAIL">Gagal</option>
              </select>
              <button
                onClick={() => {
                  setSearch("");
                  setMethodFilter("ALL");
                  setStatusFilter("ALL");
                }}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center gap-1"
              >
                <RotateCcw size={13} /> Reset Filter
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 size={30} className="animate-spin text-[#990000]" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">No.</th>
                    <th className="px-4 py-3 text-left font-semibold">Tanggal & Waktu</th>
                    <th className="px-4 py-3 text-left font-semibold">User ID</th>
                    <th className="px-4 py-3 text-left font-semibold">Method</th>
                    <th className="px-4 py-3 text-left font-semibold">URL</th>
                    <th className="px-4 py-3 text-left font-semibold">IP Address</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((log: any, idx: number) => {
                    const isOk = String(log.status_code || "").startsWith("2");
                    return (
                      <tr key={log.id} className="hover:bg-gray-50/70">
                        <td className="px-4 py-3 text-xs text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                          {formatDateTime(log.created_at)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-800">{log.user_id || "-"}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px] font-semibold">
                            {log.method}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-700 max-w-[260px] truncate">
                          {log.url}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-500">{log.ip_address}</td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "text-xs px-2.5 py-0.5 rounded-full font-medium",
                              isOk ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                            )}
                          >
                            {isOk ? "Berhasil" : `${log.status_code || "Error"}`}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setDetailLog(log)}
                            className="text-xs font-semibold text-[#990000] hover:underline inline-flex items-center gap-1"
                          >
                            <Eye size={13} /> Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-gray-400 text-xs">
                        <FileSearch size={34} className="mx-auto mb-2 opacity-30" />
                        Belum ada log audit yang sesuai filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {detailLog && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailLog(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900">Detail Log Aktivitas #{detailLog.id}</h3>
              <button onClick={() => setDetailLog(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-400 block">Tanggal & Waktu</span>
                <span className="font-medium text-gray-800">{formatDateTime(detailLog.created_at)}</span>
              </div>
              <div>
                <span className="text-gray-400 block">User ID</span>
                <span className="font-mono font-medium text-gray-800">{detailLog.user_id || "-"}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Method & Status</span>
                <span className="font-medium text-gray-800">
                  {detailLog.method} · HTTP {detailLog.status_code}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">IP Address</span>
                <span className="font-mono text-gray-800">{detailLog.ip_address}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-400 block">URL</span>
                <code className="text-gray-800 break-all">{detailLog.url}</code>
              </div>
            </div>
            {detailLog.headers && (
              <div>
                <span className="text-xs text-gray-400 block mb-1">Headers</span>
                <pre className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] overflow-x-auto text-gray-700">
                  {detailLog.headers}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-400">Memuat audit trail...</div>}>
      <AuditLogsContent />
    </Suspense>
  );
}
