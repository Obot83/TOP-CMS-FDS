"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Plus, Pencil, Trash2, Loader2, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Field, Modal, TH, Toggle } from "./ParamShared";

const TIPE_OPTIONS = ["Integer", "Decimal", "Float", "Boolean", "Time Range", "String"];
const KEY = ["fds-param-configs"];
const errMsg = (e: any) => toast.error(e.response?.data?.message ?? "Gagal menyimpan");

export default function ParamConfigTab() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: KEY,
    queryFn: () => api.get("/fds/parameter-configs").then(r => r.data),
  });
  const rows: any[] = data?.data ?? [];

  const toggleMut = useMutation({
    mutationFn: (p: any) => api.put(`/fds/parameter-configs/${p.id}`, { ...p, is_active: !p.is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: errMsg,
  });
  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/fds/parameter-configs/${id}`),
    onSuccess: () => { toast.success("Parameter dihapus"); qc.invalidateQueries({ queryKey: KEY }); },
    onError: errMsg,
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          {rows.length} parameter · {rows.filter(r => r.is_active).length} aktif
        </p>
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
                  <th className={TH}>Nama Parameter</th>
                  <th className={TH}>Nilai Default</th>
                  <th className={TH}>Tipe</th>
                  <th className={TH}>Tindakan Jika Terpenuhi</th>
                  <th className={TH + " text-center"}>Aktif</th>
                  <th className={TH + " text-right"}>Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors align-top">
                    <td className="px-4 py-3"><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{p.kode_parameter}</code></td>
                    <td className="px-4 py-3 min-w-[240px]">
                      <p className="font-medium text-gray-800">{p.nama_parameter}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{p.deskripsi}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{p.nilai_default ?? "-"}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 whitespace-nowrap">{p.tipe}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.tindakan ?? "-"}</td>
                    <td className="px-4 py-3 text-center">
                      <Toggle on={p.is_active} onClick={() => toggleMut.mutate(p)} disabled={toggleMut.isPending} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditing(p); setShowForm(true); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={15} /></button>
                        <button onClick={() => { if (confirm(`Hapus parameter ${p.kode_parameter}?`)) deleteMut.mutate(p.id); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && (
              <div className="text-center py-12 text-gray-400">
                <SlidersHorizontal size={40} className="mx-auto mb-3 opacity-30" />
                <p>Belum ada konfigurasi parameter</p>
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <ConfigForm item={editing} onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: KEY }); }} />
      )}
    </div>
  );
}

function ConfigForm({ item, onClose, onSaved }: any) {
  const isEditing = !!item;
  const [form, setForm] = useState<any>(item ?? {
    kode_parameter: "", nama_parameter: "", deskripsi: "", nilai_default: "", tipe: "Integer", tindakan: "", is_active: true,
  });
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const mut = useMutation({
    mutationFn: (d: any) => isEditing ? api.put(`/fds/parameter-configs/${item.id}`, d) : api.post("/fds/parameter-configs", d),
    onSuccess: () => { toast.success(isEditing ? "Parameter diperbarui" : "Parameter dibuat"); onSaved(); },
    onError: errMsg,
  });
  const save = () => {
    if (!form.kode_parameter?.trim() || !form.nama_parameter?.trim()) return toast.error("Kode dan nama parameter wajib diisi");
    mut.mutate(form);
  };

  return (
    <Modal title={isEditing ? "Edit Konfigurasi Parameter" : "Tambah Konfigurasi Parameter"} onClose={onClose} onSave={save} saving={mut.isPending}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kode Parameter *">
          <input value={form.kode_parameter} onChange={set("kode_parameter")} className="input-field text-sm" placeholder="FDS011" />
        </Field>
        <Field label="Tipe *">
          <select value={form.tipe} onChange={set("tipe")} className="input-field text-sm">
            {TIPE_OPTIONS.map(t => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Nama Parameter *" full>
          <input value={form.nama_parameter} onChange={set("nama_parameter")} className="input-field text-sm" placeholder="Max Login Attempt" />
        </Field>
        <Field label="Deskripsi" full>
          <textarea value={form.deskripsi ?? ""} onChange={set("deskripsi")} rows={2} className="input-field text-sm resize-none" />
        </Field>
        <Field label="Nilai Default">
          <input value={form.nilai_default ?? ""} onChange={set("nilai_default")} className="input-field text-sm" placeholder="5 kali" />
        </Field>
        <Field label="Tindakan Jika Terpenuhi">
          <input value={form.tindakan ?? ""} onChange={set("tindakan")} className="input-field text-sm" placeholder="Blokir akun sementara" />
        </Field>
        <label className="flex items-center gap-2 text-sm cursor-pointer col-span-2">
          <input type="checkbox" checked={!!form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4" />
          Aktif
        </label>
      </div>
    </Modal>
  );
}
