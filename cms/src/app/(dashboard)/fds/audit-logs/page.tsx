"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { FileSearch, Loader2, ShieldCheck, ShieldAlert } from "lucide-react";
import { formatDateTime, cn } from "@/lib/utils";

export default function FDSAuditLogsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["fds-audit-logs"],
    queryFn: () => api.get("/fds/audit-logs?prefix=/api/v1/bo/fds").then((r) => r.data),
  });

  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; total_records: number; broken_at_ids: number[] | null } | null>(null);

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const res = await api.get("/fds/audit-logs/verify");
      setVerifyResult(res.data.data);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div>
      <Topbar title="Audit Logs FDS" subtitle="Jejak audit aktivitas Fraud Detection System (SEOJK MRTI)">
        <button onClick={handleVerify} disabled={verifying} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-2">
          {verifying ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
          Verifikasi Integritas Hash-Chain
        </button>
      </Topbar>

      {verifyResult && (
        <div className="px-6 pt-4">
          <div className={cn("rounded-xl p-4 text-sm flex items-start gap-3",
            verifyResult.valid ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800")}>
            {verifyResult.valid ? <ShieldCheck size={18} className="flex-shrink-0 mt-0.5" /> : <ShieldAlert size={18} className="flex-shrink-0 mt-0.5" />}
            <div>
              {verifyResult.valid ? (
                <p>Rantai hash <strong>valid</strong> — {verifyResult.total_records} record audit log tidak terdeteksi diubah/dihapus di luar aplikasi.</p>
              ) : (
                <p>
                  <strong>Rantai hash RUSAK</strong> pada record ID: {verifyResult.broken_at_ids?.join(", ")}.
                  Ini mengindikasikan data audit log telah diubah atau dihapus langsung di database, di luar aplikasi.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="p-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Waktu</th>
                  <th className="px-4 py-3 text-left">User ID</th>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Endpoint</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.data?.map((log: any) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">{formatDateTime(log.created_at)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{log.user_id || "-"}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium">{log.method}</span></td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{log.url}</td>
                    <td className="px-4 py-3 text-xs">{log.status_code || "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{log.ip_address}</td>
                  </tr>
                ))}
                {!data?.data?.length && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      <FileSearch size={36} className="mx-auto mb-2 opacity-30" />
                      Belum ada log audit FDS
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
