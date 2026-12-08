"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import Topbar from "@/components/layout/Topbar";
import MobilePreview from "@/components/cms/MobilePreview";
import {
  Plus, Pencil, Loader2, Eye, Search, ArrowLeft, MoreVertical
} from "lucide-react";
import { formatDateTime, cn } from "@/lib/utils";
import TermsForm from "./TermsForm";

const CATEGORY_LABEL: Record<string, string> = {
  TERMS_GENERAL: "Umum",
  PRIVACY_PDP: "Kebijakan Privasi & PDP",
  TERMS_DEPOSIT: "Deposito",
  TERMS_LOAN: "Pinjaman",
  TERMS_SAVINGS: "Tabungan",
};

export default function TermsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [detailTerm, setDetailTerm] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["terms"],
    queryFn: () => api.get("/cms/terms").then((r) => r.data),
  });

  const terms = data?.data ?? [];
  const filtered = terms.filter((t: any) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      t.title?.toLowerCase().includes(q) ||
      t.slug?.toLowerCase().includes(q) ||
      (CATEGORY_LABEL[t.category] || t.category || "").toLowerCase().includes(q);
    const matchCategory =
      categoryFilter === "ALL" ||
      (CATEGORY_LABEL[t.category] || t.category) === categoryFilter;
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "PUBLISHED" && t.is_active) ||
      (statusFilter === "DRAFT" && !t.is_active);
    return matchSearch && matchCategory && matchStatus;
  });

  // Detail view with live Mobile Preview
  if (detailTerm) {
    return (
      <div>
        <Topbar
          title="Manajemen Syarat & Ketentuan"
          subtitle="Detail syarat dan ketentuan produk TOP Mobile Banking"
        />
        <div className="p-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-8 bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-50 text-[#990000]">
                    {CATEGORY_LABEL[detailTerm.category] ?? detailTerm.category}
                  </span>
                  <h2 className="text-lg font-bold text-gray-900 mt-2">{detailTerm.title}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Versi {detailTerm.version} · Diperbarui {formatDateTime(detailTerm.updated_at || detailTerm.effective_date)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDetailTerm(null)}
                    className="btn-secondary text-xs flex items-center gap-1.5"
                  >
                    <ArrowLeft size={14} /> Kembali
                  </button>
                  <button
                    onClick={() => {
                      setEditing(detailTerm);
                      setShowForm(true);
                    }}
                    className="btn-primary text-xs flex items-center gap-1.5"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-gray-50 p-4 rounded-xl">
                <div>
                  <span className="text-gray-400 block">Kategori Produk</span>
                  <span className="font-semibold text-gray-800 mt-0.5 block">
                    {CATEGORY_LABEL[detailTerm.category] ?? detailTerm.category}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">Status Publikasi</span>
                  <span className={cn("mt-1 inline-block", detailTerm.is_active ? "badge-active" : "badge-inactive")}>
                    {detailTerm.is_active ? "Published" : "Draft"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">Slug</span>
                  <code className="font-mono text-gray-700 mt-0.5 block">{detailTerm.slug}</code>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Konten Syarat & Ketentuan</h3>
                <div
                  className="wysiwyg-content text-sm border border-gray-100 rounded-xl p-4 bg-white"
                  dangerouslySetInnerHTML={{ __html: detailTerm.content || "" }}
                />
              </div>
            </div>

            <div className="xl:col-span-4">
              <MobilePreview
                mode="terms"
                termsTitle={detailTerm.title}
                termsCategory={CATEGORY_LABEL[detailTerm.category] ?? detailTerm.category}
                termsContent={detailTerm.content}
              />
            </div>
          </div>
        </div>

        {showForm && (
          <TermsForm
            term={editing}
            onClose={() => {
              setShowForm(false);
              setEditing(null);
            }}
            onSaved={() => {
              setShowForm(false);
              setEditing(null);
              setDetailTerm(null);
              qc.invalidateQueries({ queryKey: ["terms"] });
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <Topbar
        title="Manajemen Syarat & Ketentuan"
        subtitle="Kelola informasi syarat dan ketentuan produk yang ditampilkan pada aplikasi TOP Mobile Banking."
      >
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2 text-sm rounded-xl"
        >
          <Plus size={16} /> Tambah Dokumen
        </button>
      </Topbar>

      <div className="p-6">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900">Daftar Syarat & Ketentuan</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Kelola konten berdasarkan kategori dan status publikasi.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama produk atau judul..."
                  className="border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#990000]/20 w-56"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="Tabungan">Tabungan</option>
                <option value="Pinjaman">Pinjaman</option>
                <option value="Deposito">Deposito</option>
                <option value="Umum">Umum</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-700"
              >
                <option value="ALL">Semua Status</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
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
                    <th className="text-left px-4 py-3 font-semibold">Kategori / Produk</th>
                    <th className="text-left px-4 py-3 font-semibold">Judul Syarat & Ketentuan</th>
                    <th className="text-left px-4 py-3 font-semibold">Versi</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-left px-4 py-3 font-semibold">Diperbarui</th>
                    <th className="text-right px-4 py-3 font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((term: any) => (
                    <tr key={term.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-xs font-medium text-gray-700">
                        {CATEGORY_LABEL[term.category] ?? term.category}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-900 text-xs">{term.title}</p>
                        <p className="text-[11px] text-gray-400 font-mono">{term.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-500">v{term.version}</td>
                      <td className="px-4 py-3">
                        <span className={term.is_active ? "badge-active" : "badge-inactive"}>
                          {term.is_active ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                        {formatDateTime(term.updated_at || term.effective_date)}
                      </td>
                      <td className="px-4 py-3 text-right relative">
                        <button
                          type="button"
                          onClick={() => setOpenMenuId(openMenuId === term.id ? null : term.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                        >
                          <MoreVertical size={16} />
                        </button>
                        {openMenuId === term.id && (
                          <div className="absolute right-4 top-10 z-20 w-32 bg-white border border-gray-200 rounded-xl shadow-lg py-1 text-left">
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setDetailTerm(term);
                              }}
                              className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <Eye size={13} /> Detail
                            </button>
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setEditing(term);
                                setShowForm(true);
                              }}
                              className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-xs text-gray-400">
                        Tidak ada dokumen syarat & ketentuan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <TermsForm
          term={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowForm(false);
            setEditing(null);
            qc.invalidateQueries({ queryKey: ["terms"] });
          }}
        />
      )}
    </div>
  );
}
