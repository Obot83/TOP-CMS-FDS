"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Plus, Pencil, Trash2, Loader2, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Field, Modal, TH, Toggle } from "./ParamShared";

const KATEGORI = ["Akun", "Transaksi", "Jaringan", "Biometrik", "OTP/SMS", "Akses App"];
const KATEGORI_COLOR: Record<string, string> = {
  "Akun": "bg-blue-50 text-blue-700",
  "Transaksi": "bg-green-50 text-green-700",
  "Jaringan": "bg-purple-50 text-purple-700",
  "Biometrik": "bg-pink-50 text-pink-700",
  "OTP/SMS": "bg-orange-50 text-orange-700",
  "Akses App": "bg-gray-100 text-gray-700",
};
const KEY = ["fds-parameters"];
const errMsg = (e: any) => toast.error(e.response?.data?.message ?? "Gagal menyimpan");

export default function ParamListTab() {
  const qc = useQueryClient();
  const [kategori, setKategori] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: KEY,
    queryFn: () => api.get("/fds/parameters").then(r => r.data),
  });
  const all: any[] = data?.data ?? [];
  const rows = kategori ? all.filter(r => r.kategori === kategori) : all;
  const categories = Array.from(new Set([...KATEGORI, ...all.map(r => r.kategori)]));

  const toggleMut = useMutation({
    mutationFn: (p: any) => api.put(`/fds/parameters/${p.id}`, { ...p, is_active: !p.is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: errMsg,
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/fds/parameters/${id}`),
    onSuccess: () => { toast.success("Parameter dihapus"); qc.invalidateQueries({ queryKey: KEY }); },
    onError: errMsg,
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {["", ...categories].map(k => (
            <button key={k} onClick={() => setKategori(k)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                kategori === k ? "bg-primary-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
              {k || "Semua"} ({k ? all.filter(r => r.kategori === k).length : all.length})
            </button>
          ))}
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Parameter
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : isError ? (
          <p className="text-center py-12 text-red-500 text-sm">Gagal memuat data parameter</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className={TH}>Kode</th>
                  <th className={TH}>Kategori</th>
                  <th className={TH}>Parameter</th>
                  <th className={TH}>Aksi yang Direkomendasikan</th>
                  <th className={TH}>Logika Deteksi</th>
                  <th className={TH + " text-center"}>Aktif</th>
                  <th className={TH + " text-right"}>Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors align-top">
                    <td className="px-4 py-3"><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{p.kode}</code></td>
                    <td className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap", KATEGORI_COLOR[p.kategori] ?? "bg-gray-100 text-gray-700")}>
                        {p.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3 min-w-[240px]">
                      <p className="font-medium text-gray-800">{p.parameter}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{p.keterangan}</p>
                      {p.penerapan && <p className="text-[11px] text-gray-400 mt-1">Penerapan: {p.penerapan}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600 min-w-[180px]">{p.aksi ?? "-"}</td>
                    <td className="px-4 py-3 min-w-[200px]">
                      {p.logika_deteksi ? (
                        <>
                          <p className="text-gray-700">{p.logika_deteksi}</p>
                          {p.field_dipantau && <p className="text-xs text-gray-400 font-mono mt-0.5">{p.field_dipantau}</p>}
                          {p.tindakan_logika && <p className="text-xs text-gray-500 mt-0.5">→ {p.tindakan_logika}</p>}
                        </>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Toggle on={p.is_active} onClick={() => toggleMut.mutate(p)} disabled={toggleMut.isPending} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditing(p); setShowForm(true); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={15} /></button>
                        <button onClick={() => { if (confirm(`Hapus parameter ${p.kode}?`)) deleteMut.mutate(p.id); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && (
              <div className="text-center py-12 text-gray-400">
                <ListChecks size={40} className="mx-auto mb-3 opacity-30" />
                <p>Tidak ada parameter{kategori ? ` pada kategori ${kategori}` : ""}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <ParamForm item={editing} categories={categories} defaultKategori={kategori || "Akun"} onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: KEY }); }} />
      )}
    </div>
  );
}

function ParamForm({ item, categories, defaultKategori, onClose, onSaved }: any) {
  const isEditing = !!item;
  const [form, setForm] = useState<any>(item ?? {
    kode: "", kategori: defaultKategori, parameter: "", keterangan: "", aksi: "", penerapan: "API",
    field_dipantau: "", logika_deteksi: "", tindakan_logika: "", is_active: true,
  });
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const mut = useMutation({
    mutationFn: (d: any) => isEditing ? api.put(`/fds/parameters/${item.id}`, d) : api.post("/fds/parameters", d),
    onSuccess: () => { toast.success(isEditing ? "Parameter diperbarui" : "Parameter dibuat"); onSaved(); },
    onError: errMsg,
  });
  const save = () => {
    if (!form.kode?.trim() || !form.parameter?.trim()) return toast.error("Kode dan parameter wajib diisi");
    // field opsional yang kosong disimpan sebagai NULL
    const d = { ...form };
    for (const k of ["keterangan", "aksi", "penerapan", "field_dipantau", "logika_deteksi", "tindakan_logika"]) {
      if (typeof d[k] === "string" && !d[k].trim()) d[k] = null;
    }
    mut.mutate(d);
  };

  return (
    <Modal title={isEditing ? "Edit Parameter FDS" : "Tambah Parameter FDS"} onClose={onClose} onSave={save} saving={mut.isPending}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kode *">
          <input value={form.kode} onChange={set("kode")} className="input-field text-sm" placeholder="A8" />
        </Field>
        <Field label="Kategori *">
          <select value={form.kategori} onChange={set("kategori")} className="input-field text-sm">
            {categories.map((k: string) => <option key={k}>{k}</option>)}
          </select>
        </Field>
        <Field label="Parameter *" full>
          <input value={form.parameter} onChange={set("parameter")} className="input-field text-sm" />
        </Field>
        <Field label="Keterangan Singkat" full>
          <textarea value={form.keterangan ?? ""} onChange={set("keterangan")} rows={2} className="input-field text-sm resize-none" />
        </Field>
        <Field label="Aksi yang Direkomendasikan">
          <input value={form.aksi ?? ""} onChange={set("aksi")} className="input-field text-sm" placeholder="Notif/Alert" />
        </Field>
        <Field label="Penerapan">
          <select value={form.penerapan ?? ""} onChange={set("penerapan")} className="input-field text-sm">
            <option value="">-</option>
            <option>API</option>
            <option>FE</option>
            <option>API DAN FE</option>
          </select>
        </Field>
        <p className="col-span-2 text-xs font-semibold text-gray-500 uppercase tracking-wider pt-2 border-t">Logic (opsional)</p>
        <Field label="Field yang Dipantau" full>
          <input value={form.field_dipantau ?? ""} onChange={set("field_dipantau")} className="input-field text-sm font-mono" placeholder="amount, transaction_date" />
        </Field>
        <Field label="Rule / Logika Deteksi" full>
          <textarea value={form.logika_deteksi ?? ""} onChange={set("logika_deteksi")} rows={2} className="input-field text-sm resize-none" />
        </Field>
        <Field label="Tindakan" full>
          <input value={form.tindakan_logika ?? ""} onChange={set("tindakan_logika")} className="input-field text-sm" />
        </Field>
        <label className="flex items-center gap-2 text-sm cursor-pointer col-span-2">
          <input type="checkbox" checked={!!form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4" />
          Aktif
        </label>
      </div>
    </Modal>
  );
}
