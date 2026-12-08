"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import MobilePreview from "@/components/cms/MobilePreview";
import {
  Plus, Pencil, Trash2, Loader2, Eye, X, Search,
  MoreVertical, CheckCircle2, XCircle, Image as ImageIcon
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatDateTime } from "@/lib/utils";
import BannerForm, { resolveImageUrl } from "./BannerForm";

function BannersContent() {
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [viewBanner, setViewBanner] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  useEffect(() => {
    if (searchParams.get("add") === "1") {
      setEditing(null);
      setShowForm(true);
    }
  }, [searchParams]);

  const { data, isLoading } = useQuery({
    queryKey: ["banners", page],
    queryFn: () => api.get(`/cms/banners?page=${page}&limit=10`).then((r) => r.data),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.delete(`/cms/banners/${id}`),
    onSuccess: () => {
      toast.success("Banner dihapus");
      qc.invalidateQueries({ queryKey: ["banners"] });
      qc.invalidateQueries({ queryKey: ["dashboard-banners"] });
    },
    onError: () => toast.error("Gagal menghapus banner"),
  });

  const allBanners = data?.data ?? [];
  const totalBanner = data?.total ?? allBanners.length;
  const activeCount = allBanners.filter((b: any) => b.is_active).length;
  const inactiveCount = allBanners.filter((b: any) => !b.is_active).length;

  const filtered = allBanners.filter((b: any) => {
    const matchSearch =
      !search.trim() ||
      b.title?.toLowerCase().includes(search.toLowerCase()) ||
      b.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && b.is_active) ||
      (statusFilter === "INACTIVE" && !b.is_active);
    return matchSearch && matchStatus;
  });

  const previewBanners = allBanners.filter((b: any) => b.is_active);

  return (
    <div>
      <Topbar
        title="Manajemen Carousel"
        subtitle="Kelola gambar promosi pada aplikasi TOP Mobile Banking."
      >
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2 text-sm rounded-xl"
        >
          <Plus size={16} /> Tambah Banner
        </button>
      </Topbar>

      <div className="p-6 space-y-6">
        {/* 3 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Total Banner</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalBanner}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-red-50 text-[#990000]">
              <ImageIcon size={20} />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Banner Aktif</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{activeCount}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Banner Nonaktif</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{inactiveCount}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-100 text-gray-500">
              <XCircle size={20} />
            </div>
          </div>
        </div>

        {/* Two-column layout: Table (left) + Live Mobile Preview (right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Daftar Banner Table */}
          <div className="xl:col-span-8 bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-gray-900">Daftar Banner</h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari judul banner..."
                    className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000] w-48"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#990000]/20"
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
                      <th className="text-left px-4 py-3 font-semibold">No.</th>
                      <th className="text-left px-4 py-3 font-semibold">Preview</th>
                      <th className="text-left px-4 py-3 font-semibold">Judul Banner</th>
                      <th className="text-center px-4 py-3 font-semibold">Urutan</th>
                      <th className="text-left px-4 py-3 font-semibold">Status</th>
                      <th className="text-left px-4 py-3 font-semibold">Diperbarui</th>
                      <th className="text-right px-4 py-3 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.map((banner: any, idx: number) => (
                      <tr key={banner.id} className="hover:bg-gray-50/70">
                        <td className="px-4 py-3 text-gray-500 text-xs">{(page - 1) * 10 + idx + 1}</td>
                        <td className="px-4 py-3">
                          <div
                            onClick={() => setViewBanner(banner)}
                            className="relative group cursor-pointer w-20 h-10 rounded-lg overflow-hidden border border-gray-200 bg-gray-100"
                          >
                            <img
                              src={resolveImageUrl(banner.image_url)}
                              alt={banner.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Eye size={13} />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-gray-900 text-xs">{banner.title}</p>
                          <p className="text-[11px] text-gray-400 truncate max-w-[200px]">
                            {banner.description || "Tanpa deskripsi"}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-medium text-gray-700">
                          {banner.priority}
                        </td>
                        <td className="px-4 py-3">
                          <span className={banner.is_active ? "badge-active" : "badge-inactive"}>
                            {banner.is_active ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                          {formatDateTime(banner.updated_at || banner.created_at)}
                        </td>
                        <td className="px-4 py-3 text-right relative">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === banner.id ? null : banner.id)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                          >
                            <MoreVertical size={16} />
                          </button>
                          {openMenuId === banner.id && (
                            <div className="absolute right-4 top-10 z-20 w-32 bg-white border border-gray-200 rounded-xl shadow-lg py-1 text-left">
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setEditing(banner);
                                  setShowForm(true);
                                }}
                                className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  if (confirm("Hapus banner ini?")) deleteMut.mutate(banner.id);
                                }}
                                className="w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 size={13} /> Hapus
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-xs text-gray-400">
                          Tidak ada banner yang sesuai filter
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-5 py-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>
                Menampilkan {filtered.length > 0 ? 1 : 0}–{filtered.length} dari {totalBanner} banner
              </span>
              {data && data.total_pages > 1 && (
                <div className="flex gap-1.5">
                  {Array.from({ length: data.total_pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn(
                        "w-7 h-7 rounded-lg text-xs font-medium",
                        p === page ? "bg-[#990000] text-white" : "border text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Mobile Preview */}
          <div className="xl:col-span-4">
            <MobilePreview
              mode="carousel"
              banners={previewBanners}
              resolveImageUrl={resolveImageUrl}
            />
          </div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <BannerForm
          banner={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowForm(false);
            setEditing(null);
            qc.invalidateQueries({ queryKey: ["banners"] });
            qc.invalidateQueries({ queryKey: ["dashboard-banners"] });
          }}
        />
      )}

      {/* Full Image View Modal */}
      {viewBanner && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setViewBanner(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm">{viewBanner.title}</h3>
              <button
                onClick={() => setViewBanner(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 bg-gray-100 flex justify-center">
              <img
                src={resolveImageUrl(viewBanner.image_url)}
                alt={viewBanner.title}
                className="max-h-[65vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BannersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-400">Memuat halaman carousel...</div>}>
      <BannersContent />
    </Suspense>
  );
}
