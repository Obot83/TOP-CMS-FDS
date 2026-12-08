"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import { toast } from "sonner";
import { X, Loader2, FileText, Eye, Edit3 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import WYSIWYGEditor from "@/components/ui/WYSIWYGEditor";

const schema = z.object({
  slug: z.string().min(1, "Slug wajib diisi").regex(/^[a-z0-9-]+$/, "Hanya huruf kecil, angka, dan tanda hubung"),
  title: z.string().min(1, "Judul wajib diisi"),
  category: z.enum(["TERMS_GENERAL", "PRIVACY_PDP", "TERMS_DEPOSIT", "TERMS_LOAN"]),
  version: z.string().min(1, "Versi wajib diisi"),
  effective_date: z.string().min(1, "Tanggal efektif wajib diisi"),
  content: z.string().min(5, "Konten dokumen wajib diisi"),
  is_active: z.boolean(),
});
type FormData = z.infer<typeof schema>;

interface Props {
  term?: any;
  onClose: () => void;
  onSaved: () => void;
}

export default function TermsForm({ term, onClose, onSaved }: Props) {
  const isEditing = !!term;
  const [activeTab, setActiveTab] = useState<"editor" | "preview">("editor");

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: term
      ? {
          ...term,
          effective_date: term.effective_date?.split("T")[0],
        }
      : {
          category: "TERMS_GENERAL",
          version: "1.0",
          is_active: true,
          content: "",
        },
  });

  useEffect(() => {
    register("content");
  }, [register]);

  const mut = useMutation({
    mutationFn: (data: FormData) =>
      isEditing ? api.put(`/cms/terms/${term.id}`, data) : api.post("/cms/terms", data),
    onSuccess: () => {
      toast.success(isEditing ? "Dokumen berhasil diperbarui" : "Dokumen berhasil dibuat");
      onSaved();
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message ?? "Gagal menyimpan dokumen"),
  });

  const content = watch("content") || "";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="bg-white px-6 py-4 border-b flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-base leading-tight">
                {isEditing ? "Edit Dokumen Syarat & Ketentuan" : "Tambah Dokumen Syarat & Ketentuan"}
              </h2>
              <p className="text-xs text-gray-500">
                Penyusunan dokumen legal, klausul, dan kebijakan privasi aplikasi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body Scrollable */}
        <form
          onSubmit={handleSubmit((d) => mut.mutate(d))}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Slug URL *
              </label>
              <input
                {...register("slug")}
                disabled={isEditing}
                className="input-field disabled:bg-gray-50 disabled:text-gray-500 font-mono text-xs"
                placeholder="contoh: terms-general, privacy-pdp"
              />
              {errors.slug && (
                <p className="text-red-500 text-xs mt-1">{errors.slug.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kategori Dokumen *
              </label>
              <select {...register("category")} className="input-field text-sm">
                <option value="TERMS_GENERAL">Syarat & Ketentuan Umum</option>
                <option value="PRIVACY_PDP">Kebijakan Privasi & Perlindungan Data (PDP)</option>
                <option value="TERMS_DEPOSIT">S&K Deposito</option>
                <option value="TERMS_LOAN">S&K Kredit & Pinjaman</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Judul Dokumen *
            </label>
            <input
              {...register("title")}
              className="input-field"
              placeholder="Contoh: Syarat & Ketentuan Layanan TOP Mobile Banking"
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Versi *
              </label>
              <input
                {...register("version")}
                className="input-field font-mono text-xs"
                placeholder="1.0 atau 2.1"
              />
              {errors.version && (
                <p className="text-red-500 text-xs mt-1">{errors.version.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Efektif Berlaku *
              </label>
              <input
                {...register("effective_date")}
                type="date"
                className="input-field text-sm"
              />
              {errors.effective_date && (
                <p className="text-red-500 text-xs mt-1">{errors.effective_date.message}</p>
              )}
            </div>
          </div>

          {/* Field Konten Dokumen dengan Fitur WYSIWYG */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="block text-sm font-bold text-gray-800">
                  Konten Dokumen *
                </label>
                <p className="text-xs text-gray-500 mt-0.5">
                  Gunakan toolbar editor untuk memformat pasal, penomoran ayat, poin, dan kutipan
                </p>
              </div>

              {/* Toggle Mode Tab (Editor WYSIWYG vs Preview Pratinjau) */}
              <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() => setActiveTab("editor")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors ${
                    activeTab === "editor"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Edit3 size={13} />
                  <span>Editor WYSIWYG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors ${
                    activeTab === "preview"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Eye size={13} />
                  <span>Pratinjau Tampilan</span>
                </button>
              </div>
            </div>

            {activeTab === "editor" ? (
              <WYSIWYGEditor
                value={content}
                onChange={(val) =>
                  setValue("content", val, { shouldValidate: true, shouldDirty: true })
                }
                placeholder="Mulai ketikkan isi syarat & ketentuan dokumen hukum di sini..."
                minHeight="320px"
              />
            ) : (
              <div className="border border-gray-200 rounded-xl p-6 bg-gray-50/50 min-h-[320px] max-h-[450px] overflow-y-auto">
                {content.trim() ? (
                  <div
                    className="wysiwyg-content bg-white p-6 rounded-lg border border-gray-200 shadow-xs"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <FileText size={36} className="mb-2 text-gray-300" />
                    <p className="text-sm">Belum ada konten yang ditulis.</p>
                    <p className="text-xs mt-1">Beralih ke tab Editor WYSIWYG untuk mulai menulis.</p>
                  </div>
                )}
              </div>
            )}

            {errors.content && (
              <p className="text-red-500 text-xs mt-1.5 font-medium">
                {errors.content.message}
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              {...register("is_active")}
              type="checkbox"
              className="w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Publikasikan Dokumen (Status Aktif)
            </span>
          </label>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1 py-2.5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={mut.isPending}
              className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5"
            >
              {mut.isPending && <Loader2 size={16} className="animate-spin" />}
              <span>{isEditing ? "Simpan Perubahan" : "Publikasikan Dokumen"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
