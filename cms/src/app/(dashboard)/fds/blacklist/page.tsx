"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { ShieldBan, Plus, Trash2, Loader2, Search, RefreshCw, X, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { cn, formatDateTime } from "@/lib/utils";

export default function BlacklistPage() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"blacklist" | "profiles">("blacklist");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: blRes, isLoading: blLoading } = useQuery({
    queryKey: ["fds-blacklist"],
    queryFn: () => api.get("/fds/blacklist-accounts").then((r) => r.data),
  });

  const { data: profRes, isLoading: profLoading } = useQuery({
    queryKey: ["fds-tx-profiles"],
    queryFn: () => api.get("/fds/tx-profiles").then((r) => r.data),
  });

  const toggleMut = useMutation({
    mutationFn: (item: any) =>
      api.put(`/fds/blacklist-accounts/${item.id}`, {
        bank_code: item.bank_code,
        source: item.source,
        reason: item.reason,
        is_active: !item.is_active,
      }),
    onSuccess: () => {
      toast.success("Status daftar hitam diperbarui");
      qc.invalidateQueries({ queryKey: ["fds-blacklist"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/fds/blacklist-accounts/${id}`),
    onSuccess: () => {
      toast.success("Rekening dihapus dari daftar hitam");
      qc.invalidateQueries({ queryKey: ["fds-blacklist"] });
    },
  });

  const recomputeMut = useMutation({
    mutationFn: () => api.post("/fds/tx-profiles/recompute"),
    onSuccess: (res) => {
      toast.success(`Profil 30 hari diperbarui (${res.data?.data?.recomputed_customers ?? 0} nasabah)`);
      qc.invalidateQueries({ queryKey: ["fds-tx-profiles"] });
    },
    onError: () => toast.error("Gagal memperbarui profil transaksi"),
  });

  const blacklist = blRes?.data ?? [];
  const filteredBl = blacklist.filter((b: any) => {
    const q = search.toLowerCase();
    return (
      !q ||
      b.account_no?.toLowerCase().includes(q) ||
      b.reason?.toLowerCase().includes(q) ||
      b.source?.toLowerCase().includes(q)
    );
  });

  const profiles = profRes?.data ?? [];

  return (
    <div>
      <Topbar
        title="Daftar Hitam & Profil Transaksi"
        subtitle="Kelola daftar hitam rekening tujuan (Rule B14) & cache profil statistik 30 hari (FDS003)"
      >
        {activeTab === "blacklist" ? (
          <button
            onClick={() => setShowAdd(true)}
            className="btn-primary flex items-center gap-2 text-sm rounded-xl"
          >
            <Plus size={16} /> Tambah Rekening Blacklist
          </button>
        ) : (
          <button
            onClick={() => recomputeMut.mutate()}
            disabled={recomputeMut.isPending}
            className="btn-primary flex items-center gap-2 text-sm rounded-xl"
          >
            <RefreshCw size={15} className={recomputeMut.isPending ? "animate-spin" : ""} />
            Hitung Ulang Profil 30 Hari
          </button>
        )}
      </Topbar>

      <div className="p-6 space-y-6">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("blacklist")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "blacklist"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            Daftar Hitam Rekening ({blacklist.length})
          </button>
          <button
            onClick={() => setActiveTab("profiles")}
            className={cn(
              "px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
              activeTab === "profiles"
                ? "border-[#990000] text-[#990000]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            Profil Statistik 30 Hari ({profiles.length})
          </button>
        </div>

        {activeTab === "blacklist" ? (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-gray-900">Daftar Hitam Rekening (Rule B14)</h2>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nomor rekening atau alasan..."
                  className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 w-64"
                />
              </div>
            </div>

            {blLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 size={30} className="animate-spin text-[#990000]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">No. Rekening</th>
                      <th className="px-4 py-3 text-left font-semibold">Bank</th>
                      <th className="px-4 py-3 text-left font-semibold">Sumber</th>
                      <th className="px-4 py-3 text-left font-semibold">Alasan</th>
                      <th className="px-4 py-3 text-left font-semibold">Status</th>
                      <th className="px-4 py-3 text-left font-semibold">Ditambahkan</th>
                      <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBl.map((item: any) => (
                      <tr key={item.id} className="hover:bg-gray-50/70">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-900">
                          {item.account_no}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600">{item.bank_code || "-"}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#990000] text-[11px] font-semibold">
                            {item.source}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-700 max-w-xs truncate">
                          {item.reason}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => toggleMut.mutate(item)}
                            className={item.is_active ? "badge-active" : "badge-inactive"}
                          >
                            {item.is_active ? "Aktif" : "Nonaktif"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                          {formatDateTime(item.created_at)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => {
                              if (confirm("Hapus rekening ini dari daftar hitam?")) deleteMut.mutate(item.id);
                            }}
                            className="p-1.5 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredBl.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-gray-400 text-xs">
                          <ShieldBan size={34} className="mx-auto mb-2 opacity-30" />
                          Belum ada rekening dalam daftar hitam
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900">Cache Profil Transaksi 30 Hari (FDS003 / Rule B4)</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Digunakan untuk evaluasi nominal anomali (&gt; 150% rata-rata) di middleware secara cepat.
              </p>
            </div>
            {profLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 size={30} className="animate-spin text-[#990000]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Customer ID</th>
                      <th className="px-4 py-3 text-right font-semibold">Rata-rata 30 Hari (μ)</th>
                      <th className="px-4 py-3 text-right font-semibold">Std. Deviasi (σ)</th>
                      <th className="px-4 py-3 text-right font-semibold">Rata-rata Tx/Hari</th>
                      <th className="px-4 py-3 text-left font-semibold">Terakhir Dihitung</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {profiles.map((p: any) => (
                      <tr key={p.customer_id} className="hover:bg-gray-50/70">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-900">
                          {p.customer_id}
                        </td>
                        <td className="px-4 py-3 text-right text-xs font-semibold text-gray-800">
                          Rp {Number(p.avg_amount_30d).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-gray-600">
                          Rp {Number(p.stddev_amount_30d).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-gray-600">
                          {Number(p.avg_daily_tx_count).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {formatDateTime(p.last_computed_at)}
                        </td>
                      </tr>
                    ))}
                    {profiles.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-12 text-gray-400 text-xs">
                          <TrendingUp size={34} className="mx-auto mb-2 opacity-30" />
                          Belum ada data profil transaksi 30 hari. Klik &quot;Hitung Ulang Profil 30 Hari&quot; untuk memproses.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {showAdd && (
        <AddBlacklistModal
          onClose={() => setShowAdd(false)}
          onSaved={() => {
            setShowAdd(false);
            qc.invalidateQueries({ queryKey: ["fds-blacklist"] });
          }}
        />
      )}
    </div>
  );
}

function AddBlacklistModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [accountNo, setAccountNo] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [source, setSource] = useState("INTERNAL");
  const [reason, setReason] = useState("");

  const mut = useMutation({
    mutationFn: (payload: any) => api.post("/fds/blacklist-accounts", payload),
    onSuccess: () => {
      toast.success("Rekening ditambahkan ke daftar hitam");
      onSaved();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Gagal menyimpan"),
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="font-bold text-gray-900">Tambah Rekening Daftar Hitam</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mut.mutate({
              account_no: accountNo,
              bank_code: bankCode || null,
              source,
              reason,
              is_active: true,
            });
          }}
          className="space-y-3"
        >
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">Nomor Rekening Tujuan</label>
            <input
              required
              value={accountNo}
              onChange={(e) => setAccountNo(e.target.value)}
              placeholder="Contoh: 1234567890"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Kode Bank (Opsional)</label>
              <input
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value)}
                placeholder="Misal: 014 / BCA"
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Sumber</label>
              <select value={source} onChange={(e) => setSource(e.target.value)} className="input-field">
                <option value="INTERNAL">INTERNAL</option>
                <option value="OJK">OJK</option>
                <option value="KEPOLISIAN">KEPOLISIAN</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">Alasan / Kasus</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Jelaskan indikasi fraud / referensi laporan..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">
              Batal
            </button>
            <button type="submit" disabled={mut.isPending} className="btn-primary text-sm">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
