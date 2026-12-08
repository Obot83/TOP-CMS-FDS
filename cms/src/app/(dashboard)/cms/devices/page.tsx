"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Smartphone, Search, CheckCircle, Loader2, Unlink } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime, cn } from "@/lib/utils";

export default function DevicesPage() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"nik" | "requests">("nik");
  const [nik, setNik] = useState("");
  const [searchedNik, setSearchedNik] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["device-change-requests"],
    queryFn: () => api.get("/cms/devices/change-requests").then((r) => r.data),
  });

  const approveMut = useMutation({
    mutationFn: (id: number) => api.put(`/cms/devices/change-requests/${id}/approve`),
    onSuccess: () => {
      toast.success("Permintaan disetujui");
      qc.invalidateQueries({ queryKey: ["device-change-requests"] });
    },
  });

  const handleSearchNik = (e: React.FormEvent) => {
    e.preventDefault();
    if (nik.length !== 16) {
      toast.error("NIK harus 16 digit");
      return;
    }
    setSearchedNik(nik);
  };

  const requests = data?.data ?? [];
  const matchedRequests = searchedNik
    ? requests.filter((r: any) => String(r.nik || "").includes(searchedNik))
    : [];

  return (
    <div>
      <Topbar
        title="Manajemen Perangkat"
        subtitle="Cari dan kelola perangkat Mobile Banking nasabah berdasarkan Nomor Induk Kependudukan (NIK)."
      />

      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("nik")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "nik"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            Cari Perangkat (NIK)
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "requests"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            Permintaan Pindah Perangkat ({requests.length})
          </button>
        </div>

        {activeTab === "nik" ? (
          <div className="space-y-5">
            {/* Search Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-base font-bold text-gray-900 mb-1">Cari Perangkat Nasabah</h2>
              <p className="text-xs text-gray-500 mb-4">
                Masukkan 16 digit NIK nasabah untuk melihat perangkat Mobile Banking yang terikat.
              </p>

              <form onSubmit={handleSearchNik} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-gray-700">
                      Nomor Induk Kependudukan (NIK)
                    </label>
                    <span className="text-[11px] font-mono text-gray-400">
                      {nik.length} / 16
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={16}
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                    placeholder="Masukkan 16 digit NIK nasabah"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={nik.length !== 16}
                  className="btn-primary flex items-center gap-2 py-2.5 px-5 rounded-xl text-sm whitespace-nowrap"
                >
                  <Search size={16} /> Cari Perangkat
                </button>
              </form>
            </div>

            {/* Result / Empty State */}
            {!searchedNik ? (
              <div className="bg-white rounded-2xl border border-gray-200 py-14 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#990000] flex items-center justify-center mx-auto mb-3">
                  <Smartphone size={24} />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Cari perangkat Mobile Banking</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                  Masukkan NIK nasabah untuk melihat perangkat Mobile Banking yang terdaftar
                </p>
              </div>
            ) : matchedRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 py-12 px-6 text-center">
                <Unlink size={32} className="mx-auto text-gray-300 mb-2" />
                <p className="text-sm font-semibold text-gray-700">
                  Tidak ada perangkat terdaftar untuk NIK <span className="font-mono">{searchedNik}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Pastikan NIK sudah benar atau nasabah sudah mengaktifkan Mobile Banking.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {matchedRequests.map((req: any) => (
                  <div key={req.id} className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{req.name ?? "Nasabah"}</p>
                      <p className="text-xs text-gray-500">{req.phone_number}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Device ID: <code>{req.new_device_id || req.old_device_id || "-"}</code>
                      </p>
                    </div>
                    <span className="badge-active">Terikat</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <span className="font-bold text-sm text-gray-900">Riwayat Permintaan Pindah Perangkat</span>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 size={30} className="animate-spin text-[#990000]" />
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {requests.map((req: any) => (
                  <div key={req.id} className="px-5 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 bg-red-50 rounded-xl flex-shrink-0">
                        <Smartphone size={18} className="text-[#990000]" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{req.name ?? "Nasabah"}</p>
                        <p className="text-xs text-gray-500">{req.phone_number}</p>
                        <div className="flex gap-3 mt-1 text-xs text-gray-400">
                          <span>Lama: <code>{req.old_device_id ?? "-"}</code></span>
                          <span>→</span>
                          <span>Baru: <code>{req.new_device_id ?? "-"}</code></span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(req.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {req.event_type === "DEVICE_CHANGE_REQUEST" ? (
                        <button
                          onClick={() => {
                            if (confirm("Setujui permintaan ini?")) approveMut.mutate(req.id);
                          }}
                          className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
                        >
                          <CheckCircle size={14} /> Setujui
                        </button>
                      ) : (
                        <span className="badge-active">Disetujui</span>
                      )}
                    </div>
                  </div>
                ))}
                {requests.length === 0 && (
                  <div className="text-center py-12 text-gray-400 text-xs">
                    <Smartphone size={36} className="mx-auto mb-2 opacity-30" />
                    <p>Tidak ada permintaan pindah perangkat</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
