"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Shield, Loader2, AlertTriangle, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime, SEVERITY_COLOR, STATUS_COLOR, cn } from "@/lib/utils";

export default function FDSPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [reviewing, setReviewing] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewStatus, setReviewStatus] = useState("RESOLVED");

  const { data, isLoading } = useQuery({
    queryKey: ["fds-alerts", status],
    queryFn: () => api.get(`/fds/alerts?status=${status}&limit=20`).then(r => r.data),
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, status, note }: any) => api.put(`/fds/alerts/${id}/review`, { status, note }),
    onSuccess: () => {
      toast.success("Alert diperbarui");
      setReviewing(null);
      qc.invalidateQueries({ queryKey: ["fds-alerts"] });
    },
  });

  const stats = {
    open: data?.data?.filter((a: any) => a.status === "OPEN").length ?? 0,
    total: data?.total ?? 0,
  };

  return (
    <div>
      <Topbar title="Fraud Detection System" subtitle="Monitor dan tinjau aktivitas mencurigakan" />
      <div className="p-6 space-y-6">

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Alert Terbuka", value: stats.open, icon: AlertTriangle, color: "bg-red-500" },
            { label: "Total Alert", value: stats.total, icon: Shield, color: "bg-orange-500" },
            { label: "Sudah Ditinjau", value: (stats.total - stats.open), icon: CheckCircle, color: "bg-green-500" },
          ].map(s => (
            <div key={s.label} className="card flex items-center gap-4">
              <div className={`p-3 rounded-xl ${s.color}`}><s.icon size={20} className="text-white" /></div>
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b flex items-center gap-3">
            <span className="font-semibold text-gray-800">Daftar Alert</span>
            <div className="flex gap-2 ml-auto">
              {["", "OPEN", "REVIEWED", "RESOLVED"].map(s => (
                <button key={s} onClick={() => setStatus(s)}
                  className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    status === s ? "bg-primary-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
                  {s || "Semua"}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
          ) : (
            <div className="divide-y divide-gray-100">
              {data?.data?.map((alert: any) => (
                <div key={alert.id} className="px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold", SEVERITY_COLOR[alert.severity] ?? "bg-gray-100 text-gray-700")}>
                          {alert.severity}
                        </span>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", STATUS_COLOR[alert.status] ?? "bg-gray-100 text-gray-600")}>
                          {alert.status}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">{alert.alert_type}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-800">{alert.description}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                        <span>Nasabah: {alert.customer_name ?? alert.customer_id}</span>
                        <span>IP: {alert.ip_address ?? "-"}</span>
                        <span>{formatDateTime(alert.created_at)}</span>
                      </div>
                    </div>
                    {alert.status === "OPEN" && (
                      <button onClick={() => { setReviewing(alert); setReviewNote(""); setReviewStatus("RESOLVED"); }}
                        className="btn-primary text-xs py-1.5 px-3 flex-shrink-0">
                        Tinjau
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {!data?.data?.length && (
                <div className="text-center py-12 text-gray-400">
                  <Shield size={40} className="mx-auto mb-3 opacity-30" />
                  <p>Tidak ada alert{status ? ` dengan status ${status}` : ""}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {reviewing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Tinjau Alert FDS</h2>
              <button onClick={() => setReviewing(null)} className="text-gray-400 p-1"><X size={18} /></button>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-sm">
              <p className="font-medium text-gray-800">{reviewing.description}</p>
              <p className="text-gray-500 text-xs mt-1">Nasabah: {reviewing.customer_name ?? reviewing.customer_id}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Keputusan</label>
              <select value={reviewStatus} onChange={e => setReviewStatus(e.target.value)} className="input-field">
                <option value="RESOLVED">Selesaikan (Bukan Fraud)</option>
                <option value="REVIEWED">Tandai Sudah Ditinjau</option>
                <option value="FALSE_POSITIVE">False Positive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Peninjauan</label>
              <textarea value={reviewNote} onChange={e => setReviewNote(e.target.value)} rows={3}
                className="input-field resize-none" placeholder="Tuliskan catatan..." />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReviewing(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={() => reviewMut.mutate({ id: reviewing.id, status: reviewStatus, note: reviewNote })}
                disabled={reviewMut.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {reviewMut.isPending && <Loader2 size={14} className="animate-spin" />}
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}