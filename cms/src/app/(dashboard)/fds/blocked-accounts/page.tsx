"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Lock, Unlock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";

export default function BlockedAccountsPage() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["fds-blocked-accounts"],
    queryFn: () => api.get("/fds/blocked-accounts").then((r) => r.data),
  });

  const unblockMut = useMutation({
    mutationFn: ({ customerId, reason }: { customerId: string; reason: string }) =>
      api.delete(`/fds/blocked-accounts/${customerId}`, { data: { reason } }),
    onSuccess: () => {
      toast.success("Blokir akun berhasil dibuka");
      qc.invalidateQueries({ queryKey: ["fds-blocked-accounts"] });
    },
    onError: (e: any) => toast.error(e.response?.data?.message ?? "Gagal membuka blokir"),
  });

  return (
    <div>
      <Topbar title="Pemulihan Akun Terblokir" subtitle="Daftar akun nasabah yang terkena Auto-Lock FDS & prosedur pembukaan blokir" />
      <div className="p-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="divide-y divide-gray-100">
              {data?.data?.map((item: any) => {
                const isBlocked = !item.unblocked_at;
                return (
                  <div key={item.id} className="px-5 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-2.5 rounded-xl flex-shrink-0 ${isBlocked ? "bg-red-50" : "bg-green-50"}`}>
                        {isBlocked ? <Lock size={18} className="text-red-600" /> : <Unlock size={18} className="text-green-600" />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{item.customer_name ?? item.customer_id}</p>
                        <p className="text-xs text-gray-500">No HP (Masked): {item.phone_number ?? "-"} · ID: <code>{item.customer_id}</code></p>
                        <p className="text-sm text-gray-700 mt-1">{item.reason_blocked ?? "Diblokir oleh FDS"}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Diblokir: {item.blocked_at ? formatDateTime(item.blocked_at) : "-"}
                          {item.unblocked_at && ` · Dibuka: ${formatDateTime(item.unblocked_at)}`}
                        </p>
                      </div>
                    </div>
                    <div>
                      {isBlocked ? (
                        <button
                          onClick={() => {
                            const reason = prompt("Masukkan nomor Berita Acara / alasan pembukaan blokir:");
                            if (reason) unblockMut.mutate({ customerId: item.customer_id, reason });
                          }}
                          className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
                        >
                          <Unlock size={14} /> Buka Blokir
                        </button>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Pulih</span>
                      )}
                    </div>
                  </div>
                );
              })}
              {!data?.data?.length && (
                <div className="text-center py-12 text-gray-400">
                  <Lock size={40} className="mx-auto mb-3 opacity-30" />
                  <p>Tidak ada akun terblokir</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
