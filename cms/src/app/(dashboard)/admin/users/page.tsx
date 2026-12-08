"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import { Plus, Trash2, Edit, Users, Loader2, X, Search, Eye } from "lucide-react";
import { toast } from "sonner";
import { ROLE_LABELS } from "@/lib/rbac";

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api.get("/admin/users").then((r) => r.data),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      toast.success("User dihapus");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const users = data?.data ?? [];
  const filtered = users.filter((u: any) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      u.username?.toLowerCase().includes(q) ||
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q);
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && u.is_active) ||
      (statusFilter === "INACTIVE" && !u.is_active);
    return matchSearch && matchRole && matchStatus;
  });

  return (
    <div>
      <Topbar
        title="Manajemen User CMS"
        subtitle="Pengelolaan akun staf dan peran RBAC TOP Mobile Banking"
      >
        <button
          onClick={() => setCreating(true)}
          className="btn-primary flex items-center gap-2 text-sm rounded-xl"
        >
          <Plus size={16} /> Tambah User
        </button>
      </Topbar>

      <div className="p-6">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">Daftar User</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, username, atau email"
                  className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 w-56"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Role</option>
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Status</option>
                <option value="ACTIVE">Aktif</option>
                <option value="INACTIVE">Nonaktif</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 size={30} className="animate-spin text-[#990000]" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">No.</th>
                    <th className="px-4 py-3 text-left font-semibold">Nama Lengkap</th>
                    <th className="px-4 py-3 text-left font-semibold">Username</th>
                    <th className="px-4 py-3 text-left font-semibold">Email</th>
                    <th className="px-4 py-3 text-left font-semibold">Role</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((u: any, idx: number) => (
                    <tr key={u.user_id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-xs text-gray-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-900 text-xs">{u.full_name || "-"}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700">{u.username}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{u.email || "-"}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#990000] text-xs font-medium">
                          {ROLE_LABELS[u.role as keyof typeof ROLE_LABELS] ?? u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={u.is_active ? "badge-active" : "badge-inactive"}>
                          {u.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() => setDetail(u)}
                          title="Detail"
                          className="p-1.5 text-gray-500 hover:text-gray-900"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => setEditing(u)}
                          title="Edit"
                          className="p-1.5 text-gray-500 hover:text-[#990000]"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("Hapus user ini?")) deleteMut.mutate(u.user_id);
                          }}
                          title="Hapus"
                          className="p-1.5 text-gray-500 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-400 text-xs">
                        <Users size={34} className="mx-auto mb-2 opacity-30" />
                        Belum ada user yang sesuai filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {detail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-gray-900">Detail User CMS</h3>
              <button onClick={() => setDetail(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-gray-400 block">Nama Lengkap</span>
                <span className="font-semibold text-gray-900">{detail.full_name || "-"}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Username</span>
                <span className="font-mono text-gray-800">{detail.username}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Email</span>
                <span className="text-gray-800">{detail.email || "-"}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Role</span>
                <span className="font-semibold text-[#990000]">
                  {ROLE_LABELS[detail.role as keyof typeof ROLE_LABELS] ?? detail.role}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Status</span>
                <span className={detail.is_active ? "badge-active" : "badge-inactive"}>
                  {detail.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {(creating || editing) && (
        <UserForm
          item={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={() => {
            setCreating(false);
            setEditing(null);
            qc.invalidateQueries({ queryKey: ["admin-users"] });
          }}
        />
      )}
    </div>
  );
}

function UserForm({ item, onClose, onSaved }: any) {
  const isEditing = !!item;
  const [form, setForm] = useState(
    item
      ? { ...item, password: "" }
      : { username: "", password: "", role: "MARKETING_ADMIN", full_name: "", email: "", is_active: true }
  );

  const mut = useMutation({
    mutationFn: (d: any) => (isEditing ? api.put(`/admin/users/${item.user_id}`, d) : api.post("/admin/users", d)),
    onSuccess: () => {
      toast.success(isEditing ? "User diperbarui" : "User dibuat");
      onSaved();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Gagal menyimpan"),
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg">{isEditing ? "Edit User" : "Tambah User Baru"}</h3>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mut.mutate(form);
          }}
          className="space-y-3"
        >
          {!isEditing && (
            <div>
              <label className="text-xs font-medium text-gray-600">Username</label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="input-field mt-1"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600">
              Password {isEditing && "(kosongkan jika tidak diubah)"}
            </label>
            <input
              type="password"
              required={!isEditing}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Nama Lengkap</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="input-field mt-1"
            >
              {Object.entries(ROLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          {isEditing && (
            <label className="flex items-center gap-2 text-sm pt-1">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              User aktif
            </label>
          )}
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
