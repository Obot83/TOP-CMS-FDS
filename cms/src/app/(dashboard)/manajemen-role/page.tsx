"use client";
import { useState } from "react";
import Topbar from "@/components/layout/Topbar";
import { ROLE_LABELS, BORole } from "@/lib/rbac";
import { Search, Eye, ShieldCheck, X } from "lucide-react";

const PERMISSION_MODULES = [
  { group: "Dashboard", perms: ["Lihat Ringkasan Dashboard"] },
  {
    group: "Manajemen Carousel",
    perms: [
      "Lihat Daftar & Preview Banner",
      "Tambah Banner Baru",
      "Ubah Banner & Status",
      "Hapus Banner",
    ],
  },
  {
    group: "Manajemen Syarat & Ketentuan",
    perms: [
      "Lihat Daftar & Detail S&K (CBS sync)",
      "Tambah S&K Baru",
      "Ubah Konten S&K",
      "Publikasi & Arsip S&K (Maker-Checker)",
      "Hapus S&K",
    ],
  },
  {
    group: "Audit Trail — CMS",
    perms: ["Lihat Riwayat Aktivitas CMS", "Export CSV Audit Trail CMS"],
  },
  {
    group: "Audit Trail — Mobile Banking",
    perms: ["Lihat Log API Mobile Banking", "Export CSV Log Mobile Banking"],
  },
  {
    group: "Manajemen Perangkat",
    perms: ["Cari Perangkat Nasabah (NIK)", "Unbind Perangkat Nasabah"],
  },
  {
    group: "Manajemen Role & Permission",
    perms: [
      "Lihat Daftar Role & Permission",
      "Buat Custom Role Baru",
      "Ubah Role & Atur Permission",
      "Hapus Custom Role",
    ],
  },
  {
    group: "Manajemen User CMS",
    perms: [
      "Lihat Daftar User CMS",
      "Tambah User CMS",
      "Ubah Profil, Role & Status User",
      "Hapus User CMS",
    ],
  },
];

const ROLE_DATA: {
  code: BORole;
  name: string;
  desc: string;
  type: "Sistem" | "Custom";
  permCount: number;
  active: boolean;
}[] = [
  {
    code: "SUPER_ADMIN",
    name: ROLE_LABELS.SUPER_ADMIN,
    desc: "Akses penuh seluruh modul CMS, FDS, User, dan Audit Trail",
    type: "Sistem",
    permCount: 24,
    active: true,
  },
  {
    code: "MARKETING_ADMIN",
    name: ROLE_LABELS.MARKETING_ADMIN,
    desc: "Pengelolaan konten banner carousel dan promosi aplikasi",
    type: "Sistem",
    permCount: 7,
    active: true,
  },
  {
    code: "LEGAL_COMPLIANCE",
    name: ROLE_LABELS.LEGAL_COMPLIANCE,
    desc: "Pengelolaan dan publikasi Syarat & Ketentuan produk",
    type: "Sistem",
    permCount: 6,
    active: true,
  },
  {
    code: "CS_OFFICER",
    name: ROLE_LABELS.CS_OFFICER,
    desc: "Pencarian dan pengelolaan perangkat Mobile Banking nasabah",
    type: "Sistem",
    permCount: 5,
    active: true,
  },
  {
    code: "FRAUD_ANALYST",
    name: ROLE_LABELS.FRAUD_ANALYST,
    desc: "Investigasi alert FDS dan manajemen perangkat nasabah",
    type: "Sistem",
    permCount: 8,
    active: true,
  },
  {
    code: "AUDITOR",
    name: ROLE_LABELS.AUDITOR,
    desc: "Akses baca seluruh modul dan export Audit Trail",
    type: "Sistem",
    permCount: 10,
    active: true,
  },
];

export default function ManajemenRolePage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [detailRole, setDetailRole] = useState<(typeof ROLE_DATA)[0] | null>(null);

  const filtered = ROLE_DATA.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q);
    const matchType = typeFilter === "ALL" || r.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div>
      <Topbar
        title="Manajemen Role & Permission"
        subtitle="Kelola role dan hak akses yang dimiliki user CMS TOP Mobile Banking."
      />

      <div className="p-6">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">Daftar Role</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau kode role"
                  className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 w-52"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Tipe</option>
                <option value="Sistem">Sistem</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">No.</th>
                  <th className="px-4 py-3 text-left font-semibold">Nama Role</th>
                  <th className="px-4 py-3 text-left font-semibold">Kode</th>
                  <th className="px-4 py-3 text-left font-semibold">Deskripsi</th>
                  <th className="px-4 py-3 text-left font-semibold">Tipe</th>
                  <th className="px-4 py-3 text-center font-semibold">Permission</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((role, idx) => (
                  <tr key={role.code} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3 text-xs text-gray-500">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900 text-xs">{role.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{role.code}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">{role.desc}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
                        {role.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-gray-800">
                      {role.permCount}
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge-active">Aktif</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDetailRole(role)}
                        className="text-xs font-semibold text-[#990000] hover:underline inline-flex items-center gap-1"
                      >
                        <Eye size={13} /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Role Permission Matrix Modal */}
      {detailRole && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailRole(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-[#990000]" />
                <div>
                  <h3 className="font-bold text-gray-900">{detailRole.name}</h3>
                  <p className="text-xs text-gray-500 font-mono">{detailRole.code}</p>
                </div>
              </div>
              <button onClick={() => setDetailRole(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Matriks Izin Akses (8 Modul · 24 Permission)
              </h4>
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {PERMISSION_MODULES.map((mod) => (
                  <div key={mod.group} className="p-3.5 bg-white">
                    <p className="text-xs font-bold text-gray-800 mb-2">{mod.group}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {mod.perms.map((p) => (
                        <span
                          key={p}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-red-50 text-[#990000] font-medium"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
