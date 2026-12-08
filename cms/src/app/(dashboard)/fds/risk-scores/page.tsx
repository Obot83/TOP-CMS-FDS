"use client";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Gauge, Loader2 } from "lucide-react";
import { formatDateTime, SEVERITY_COLOR, cn } from "@/lib/utils";

export default function RiskScoresPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["fds-risk-scores"],
    queryFn: () => api.get("/fds/risk-scores").then((r) => r.data),
  });

  const scores: any[] = data?.data ?? [];

  return (
    <div>
      <Topbar
        title="Skor Risiko Nasabah"
        subtitle="Agregat risiko gabungan per nasabah dari seluruh alert FDS (bukan alert yang berdiri sendiri)"
      />
      <div className="p-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Nasabah</th>
                  <th className="px-4 py-3 text-left">No. HP</th>
                  <th className="px-4 py-3 text-left">Skor Risiko</th>
                  <th className="px-4 py-3 text-left">Level</th>
                  <th className="px-4 py-3 text-left">Alert Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {scores.map((row) => (
                  <tr key={row.customer_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{row.customer_name ?? row.customer_id}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{row.phone_number ?? "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className={cn("h-full rounded-full",
                              row.risk_level === "CRITICAL" ? "bg-purple-500" :
                              row.risk_level === "HIGH" ? "bg-red-500" :
                              row.risk_level === "MEDIUM" ? "bg-orange-400" : "bg-yellow-400")}
                            style={{ width: `${Math.min(100, (Number(row.risk_score) / 200) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-gray-600">{row.risk_score}/200</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold", SEVERITY_COLOR[row.risk_level] ?? "bg-gray-100 text-gray-700")}>
                        {row.risk_level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{row.last_alert_at ? formatDateTime(row.last_alert_at) : "-"}</td>
                  </tr>
                ))}
                {!scores.length && (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-400">
                      <Gauge size={36} className="mx-auto mb-2 opacity-30" />
                      Belum ada nasabah dengan skor risiko tercatat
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
