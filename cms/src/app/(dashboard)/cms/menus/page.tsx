"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Plus, Pencil, Trash2, GripVertical, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ICON_OPTIONS = ["transfer","payment","qris","deposit","loan","history","topup","pulsa","pdam","listrik","internet","bpjs","tiket"];

export default function MenusPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["menus-cms"],
    queryFn: () => api.get("/cms/menus").then(r => r.data),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/cms/menus/${id}`),
    onSuccess: () => { toast.success("Menu dihapus"); qc.invalidateQueries({ queryKey: ["menus-cms"] }); },
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, menu }: any) => api.put(`/cms/menus/${id}`, { ...menu, is_visible: !menu.is_visible }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["menus-cms"] }); },
  });

  return (
    <div>
      <Topbar title="Dynamic Menu Layout" subtitle="Konfigurasi tampilan menu aplikasi mobile" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">{data?.data?.length ?? 0} menu terdaftar</p>
          <button onClick={() => { setEditing(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Tambah Menu
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
        ) : (
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-10">#</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Menu</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Kode</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Route</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Badge</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Tampil</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.data?.map((menu: any) => (
                  <tr key={menu.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-400 text-xs">{menu.priority}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                          <span className="text-primary-500 text-xs font-bold">{menu.icon_name?.slice(0,2).toUpperCase()}</span>
                        </div>
                        <span className="font-medium text-gray-800">{menu.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{menu.code}</code></td>
                    <td className="px-4 py-3 text-gray-500 text-xs font-mono">{menu.route}</td>
                    <td className="px-4 py-3">
                      {menu.badge_text && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white" style={{ backgroundColor: menu.badge_color || "#E53E3E" }}>
                          {menu.badge_text}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleMut.mutate({ id: menu.id, menu })}
                        className={cn("w-11 h-6 rounded-full transition-colors relative", menu.is_visible ? "bg-primary-500" : "bg-gray-200")}>
                        <span className={cn("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform",
                          menu.is_visible ? "translate-x-[22px]" : "translate-x-0.5")} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditing(menu); setShowForm(true); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => { if (confirm("Hapus menu ini?")) deleteMut.mutate(menu.id); }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <MenuForm
          menu={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={() => { setShowForm(false); setEditing(null); qc.invalidateQueries({ queryKey: ["menus-cms"] }); }}
        />
      )}
    </div>
  );
}

function MenuForm({ menu, onClose, onSaved }: any) {
  const isEditing = !!menu;
  const [form, setForm] = useState(menu ?? { code:"", title:"", icon_name:"transfer", route:"", badge_text:"", badge_color:"#C8102E", priority:1, is_visible:true, is_active:true });
  const mut = useMutation({
    mutationFn: (d: any) => isEditing ? api.put(`/cms/menus/${menu.id}`, d) : api.post("/cms/menus", d),
    onSuccess: () => { toast.success(isEditing ? "Menu diperbarui" : "Menu dibuat"); onSaved(); },
    onError: (e: any) => toast.error(e.response?.data?.message ?? "Gagal"),
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">{isEditing ? "Edit Menu" : "Tambah Menu"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">✕</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Kode Menu *", key: "code", placeholder: "TRANSFER" },
            { label: "Label Tampil *", key: "title", placeholder: "Transfer" },
            { label: "Nama Icon", key: "icon_name", placeholder: "transfer" },
            { label: "Route *", key: "route", placeholder: "/transfer" },
            { label: "Badge Text", key: "badge_text", placeholder: "BARU" },
            { label: "Badge Color", key: "badge_color", placeholder: "#C8102E" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input value={form[key] ?? ""} onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="input-field text-sm" placeholder={placeholder} />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Prioritas</label>
            <input type="number" min={1} value={form.priority} onChange={e => setForm({ ...form, priority: +e.target.value })}
              className="input-field text-sm" />
          </div>
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_visible} onChange={e => setForm({ ...form, is_visible: e.target.checked })} className="w-4 h-4" />
            Tampilkan
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4" />
            Aktif
          </label>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Batal</button>
          <button onClick={() => mut.mutate(form)} disabled={mut.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {mut.isPending && <Loader2 size={14} className="animate-spin" />}
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}