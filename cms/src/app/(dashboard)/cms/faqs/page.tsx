"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Plus, Trash2, Edit, HelpCircle, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export default function FAQsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [creating, setCreating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["cms-faqs"],
    queryFn: () => api.get("/cms/faqs").then((r) => r.data),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/cms/faqs/${id}`),
    onSuccess: () => { toast.success("FAQ dihapus"); qc.invalidateQueries({ queryKey: ["cms-faqs"] }); },
  });

  return (
    <div>
      <Topbar title="Pusat Bantuan / FAQ" subtitle="Kelola pertanyaan yang sering diajukan nasabah" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">{data?.data?.length ?? 0} FAQ terdaftar</p>
          <button onClick={() => setCreating(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Tambah FAQ
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="space-y-3">
            {data?.data?.map((f: any) => (
              <div key={f.id} className="card flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <HelpCircle size={16} className="text-primary-500" />
                    <h3 className="font-semibold text-gray-900">{f.question}</h3>
                  </div>
                  <p className="text-sm text-gray-600">{f.answer}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${f.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {f.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                  <button onClick={() => setEditing(f)} className="p-1.5 text-gray-500 hover:text-primary-500"><Edit size={15} /></button>
                  <button onClick={() => { if (confirm("Hapus FAQ ini?")) deleteMut.mutate(f.id); }} className="p-1.5 text-gray-500 hover:text-red-500"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
            {!data?.data?.length && (
              <div className="card text-center py-12 text-gray-400">
                <HelpCircle size={40} className="mx-auto mb-3 opacity-30" />
                <p>Belum ada data FAQ</p>
              </div>
            )}
          </div>
        )}
      </div>

      {(creating || editing) && (
        <FAQForm
          item={editing}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { setCreating(false); setEditing(null); qc.invalidateQueries({ queryKey: ["cms-faqs"] }); }}
        />
      )}
    </div>
  );
}

function FAQForm({ item, onClose, onSaved }: any) {
  const isEditing = !!item;
  const [form, setForm] = useState(item ?? { category_id: 1, question: "", answer: "", priority: 1, is_active: true });

  const mut = useMutation({
    mutationFn: (d: any) => (isEditing ? api.put(`/cms/faqs/${item.id}`, d) : api.post("/cms/faqs", d)),
    onSuccess: () => { toast.success(isEditing ? "FAQ diperbarui" : "FAQ dibuat"); onSaved(); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? "Gagal menyimpan"),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">{isEditing ? "Edit FAQ" : "Tambah FAQ"}</h2>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Pertanyaan</label>
            <input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Jawaban</label>
            <textarea rows={4} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Prioritas</label>
              <input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })} className="input-field" />
            </div>
            <label className="flex items-center gap-2 text-sm mt-5">
              <input type="checkbox" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Aktif
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary">Batal</button>
          <button onClick={() => mut.mutate(form)} disabled={mut.isPending} className="btn-primary">Simpan</button>
        </div>
      </div>
    </div>
  );
}
