"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Plus, Trash2, Edit, BellRing, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export default function PopupsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [creating, setCreating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["cms-popups"],
    queryFn: () => api.get("/cms/popups").then((r) => r.data),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/cms/popups/${id}`),
    onSuccess: () => {
      toast.success("Pop-up dihapus");
      qc.invalidateQueries({ queryKey: ["cms-popups"] });
    },
  });

  const toggleMut = useMutation({
    mutationFn: (p: any) => api.put(`/cms/popups/${p.id}`, { ...p, is_active: !p.is_active }),
    onSuccess: () => {
      toast.success("Status diperbarui");
      qc.invalidateQueries({ queryKey: ["cms-popups"] });
    },
  });

  return (
    <div>
      <Topbar title="Pengumuman Pop-up" subtitle="Kelola modal dialog in-app (Promotional, Maintenance, Force Update)" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">{data?.data?.length ?? 0} pengumuman terdaftar</p>
          <button onClick={() => setCreating(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Tambah Pop-up
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data?.data?.map((p: any) => (
              <div key={p.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BellRing size={18} className="text-primary-500" />
                    <h3 className="font-semibold text-gray-900">{p.title}</h3>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">{p.category}</span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{p.content}</p>
                <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t">
                  <span>Frekuensi: <strong>{p.frequency}</strong></span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleMut.mutate(p)}
                      className={`px-2 py-0.5 rounded-full font-medium ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                    >
                      {p.is_active ? "Aktif" : "Nonaktif"}
                    </button>
                    <button onClick={() => setEditing(p)} className="p-1.5 text-gray-500 hover:text-primary-500"><Edit size={15} /></button>
                    <button onClick={() => { if (confirm("Hapus pop-up ini?")) deleteMut.mutate(p.id); }} className="p-1.5 text-gray-500 hover:text-red-500"><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            ))}
            {!data?.data?.length && (
              <div className="col-span-2 card text-center py-12 text-gray-400">
                <BellRing size={40} className="mx-auto mb-3 opacity-30" />
                <p>Belum ada pengumuman pop-up</p>
              </div>
            )}
          </div>
        )}
      </div>

      {(creating || editing) && (
        <PopupForm
          item={editing}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { setCreating(false); setEditing(null); qc.invalidateQueries({ queryKey: ["cms-popups"] }); }}
        />
      )}
    </div>
  );
}

function PopupForm({ item, onClose, onSaved }: any) {
  const isEditing = !!item;
  const [form, setForm] = useState(
    item ?? {
      title: "",
      content: "",
      category: "PROMOTIONAL",
      frequency: "ONCE_PER_SESSION",
      button_primary_text: "Mengerti",
      button_primary_action: "",
      is_active: true,
    }
  );

  const mut = useMutation({
    mutationFn: (d: any) => (isEditing ? api.put(`/cms/popups/${item.id}`, d) : api.post("/cms/popups", d)),
    onSuccess: () => { toast.success(isEditing ? "Pop-up diperbarui" : "Pop-up dibuat"); onSaved(); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? "Gagal menyimpan"),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">{isEditing ? "Edit Pop-up" : "Tambah Pop-up"}</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Judul</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                <option value="PROMOTIONAL">PROMOTIONAL</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="FORCE_UPDATE">FORCE_UPDATE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Frekuensi</label>
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="input-field">
                <option value="ALWAYS">ALWAYS</option>
                <option value="ONCE_PER_SESSION">ONCE_PER_SESSION</option>
                <option value="ONCE_PER_DAY">ONCE_PER_DAY</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Isi Pesan</label>
            <textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Teks Tombol Utama</label>
              <input value={form.button_primary_text} onChange={(e) => setForm({ ...form, button_primary_text: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Aksi Tombol (URL/Route)</label>
              <input value={form.button_primary_action ?? ""} onChange={(e) => setForm({ ...form, button_primary_action: e.target.value })} className="input-field" placeholder="/deposit/open" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Aktifkan sekarang
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary">Batal</button>
          <button onClick={() => mut.mutate(form)} disabled={mut.isPending} className="btn-primary">Simpan</button>
        </div>
      </div>
    </div>
  );
}
