"use client";
import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import { toast } from "sonner";
import { X, Loader2, UploadCloud, Eye, Trash2, RefreshCw, Image as ImageIcon } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

const schema = z.object({
  title: z.string().min(1, "Judul wajib diisi"),
  description: z.string().optional(),
  image_url: z.string().min(1, "Gambar banner wajib diunggah"),
  action_type: z.enum(["NONE", "EXTERNAL_URL", "DEEP_LINK"]),
  action_value: z.string().optional(),
  priority: z.number().int().min(1),
  is_active: z.boolean(),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

interface Props { banner?: any; onClose: () => void; onSaved: () => void; }

export const resolveImageUrl = (url?: string) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:") || url.startsWith("data:")) {
    return url;
  }
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  return baseUrl + (url.startsWith("/") ? url : "/" + url);
};

export default function BannerForm({ banner, onClose, onSaved }: Props) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: banner ?? {
      action_type: "NONE", priority: 1, is_active: true, image_url: "",
    },
  });

  const isEditing = !!banner;
  const actionType = watch("action_type");
  const imageUrl = watch("image_url");

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [manualUrlMode, setManualUrlMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mut = useMutation({
    mutationFn: (data: FormData) =>
      isEditing ? api.put(`/cms/banners/${banner.id}`, data) : api.post("/cms/banners", data),
    onSuccess: () => { toast.success(isEditing ? "Banner diperbarui" : "Banner dibuat"); onSaved(); },
    onError: (err: any) => toast.error(err.response?.data?.message ?? "Gagal menyimpan banner"),
  });

  const handleUploadFile = async (file: File) => {
    if (!file) return;

    // Validate size (maksimal 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar (maksimal 5MB)");
      return;
    }

    // Validate image format
    if (!file.type.startsWith("image/")) {
      toast.error("File yang diunggah harus berupa gambar (JPG, PNG, WEBP, GIF)");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const res = await api.post("/cms/banners/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedUrl = res.data?.data?.full_url || res.data?.data?.url;
      if (uploadedUrl) {
        setValue("image_url", uploadedUrl, { shouldValidate: true });
        toast.success("Gambar banner berhasil diunggah!");
      } else {
        toast.error("Gagal mendapatkan URL gambar dari server");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Gagal mengunggah gambar");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUploadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUploadFile(file);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white px-6 py-4 border-b flex items-center justify-between rounded-t-2xl z-10">
            <h2 className="font-semibold text-gray-900">{isEditing ? "Edit Banner" : "Tambah Banner"}</h2>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
          </div>

          <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Judul Banner *</label>
              <input {...register("title")} className="input-field" placeholder="Contoh: Promo Deposito Spesial" />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
              <textarea {...register("description")} rows={2} className="input-field resize-none" placeholder="Deskripsi singkat promo..." />
            </div>

            {/* Field Upload & View Gambar */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Gambar Banner *</label>
                <button
                  type="button"
                  onClick={() => setManualUrlMode(!manualUrlMode)}
                  className="text-xs text-primary-600 hover:text-primary-700 underline"
                >
                  {manualUrlMode ? "Gunakan Upload File" : "Input URL Manual"}
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />

              {manualUrlMode ? (
                <div>
                  <input
                    {...register("image_url")}
                    className="input-field"
                    placeholder="https://contoh.com/banner.png atau /uploads/..."
                  />
                  {imageUrl && (
                    <div className="mt-2 relative rounded-xl overflow-hidden border border-gray-200 group">
                      <img
                        src={resolveImageUrl(imageUrl)}
                        alt="Preview"
                        className="w-full h-36 object-cover bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowViewModal(true)}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-sm font-medium"
                      >
                        <Eye size={18} /> Lihat Hasil Penuh
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {imageUrl ? (
                    /* Tampilan jika gambar sudah diupload/ada */
                    <div className="space-y-2">
                      <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shadow-sm group">
                        <img
                          src={resolveImageUrl(imageUrl)}
                          alt="Banner Preview"
                          className="w-full h-44 object-cover"
                        />
                        {/* Overlay Actions */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setShowViewModal(true)}
                            className="bg-white/95 hover:bg-white text-gray-800 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow"
                          >
                            <Eye size={15} className="text-primary-600" /> Lihat Penuh
                          </button>
                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() => fileInputRef.current?.click()}
                            className="bg-white/95 hover:bg-white text-gray-800 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow"
                          >
                            <RefreshCw size={14} className={isUploading ? "animate-spin" : ""} /> Ganti
                          </button>
                          <button
                            type="button"
                            onClick={() => setValue("image_url", "", { shouldValidate: true })}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow"
                          >
                            <Trash2 size={14} /> Hapus
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                        <span className="truncate max-w-[280px]">File: {imageUrl.split("/").pop()}</span>
                        <button
                          type="button"
                          onClick={() => setShowViewModal(true)}
                          className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                        >
                          <Eye size={13} /> View Hasil Penuh
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Dropzone / Upload Area */
                    <div
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => !isUploading && fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                        isDragging
                          ? "border-primary-500 bg-primary-50/50"
                          : "border-gray-300 hover:border-primary-400 hover:bg-gray-50/70"
                      }`}
                    >
                      {isUploading ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <Loader2 size={32} className="animate-spin text-primary-500 mb-2" />
                          <p className="text-sm font-medium text-gray-700">Mengunggah gambar banner...</p>
                          <p className="text-xs text-gray-400 mt-1">Menyimpan ke server...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-2">
                          <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center mb-3 text-primary-500">
                            <UploadCloud size={24} />
                          </div>
                          <p className="text-sm font-semibold text-gray-800">
                            Klik untuk upload gambar atau seret file ke sini
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG, JPEG, WEBP, atau GIF (Maks. 5MB)
                          </p>
                          <span className="mt-3 inline-block px-3.5 py-1.5 text-xs font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors border border-primary-100">
                            Pilih File Gambar
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {errors.image_url && (
                    <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.image_url.message}</p>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Aksi</label>
                <select {...register("action_type")} className="input-field">
                  <option value="NONE">Tidak Ada</option>
                  <option value="EXTERNAL_URL">URL Eksternal</option>
                  <option value="DEEP_LINK">Deep Link</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prioritas</label>
                <input {...register("priority", { valueAsNumber: true })} type="number" min={1} className="input-field" />
              </div>
            </div>

            {actionType !== "NONE" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL / Route</label>
                <input {...register("action_value")} className="input-field" placeholder={actionType === "DEEP_LINK" ? "/deposit/open" : "https://..."} />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mulai Tayang</label>
                <input {...register("start_time")} type="datetime-local" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selesai Tayang</label>
                <input {...register("end_time")} type="datetime-local" className="input-field" />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register("is_active")} type="checkbox" className="w-4 h-4 text-primary-500 rounded" />
              <span className="text-sm font-medium text-gray-700">Aktifkan Banner</span>
            </label>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
              <button type="submit" disabled={mut.isPending || isUploading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {mut.isPending && <Loader2 size={14} className="animate-spin" />}
                {isEditing ? "Simpan Perubahan" : "Tambah Banner"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal View Hasil Penuh (Lightbox) */}
      {showViewModal && imageUrl && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <ImageIcon size={18} className="text-primary-600" />
                <h3 className="text-sm font-bold text-gray-800">Pratinjau Hasil Gambar Banner</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 bg-gray-900 flex items-center justify-center min-h-[250px] max-h-[70vh] overflow-hidden">
              <img
                src={resolveImageUrl(imageUrl)}
                alt="Full Banner Preview"
                className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-md"
              />
            </div>

            <div className="p-4 bg-white border-t flex items-center justify-between text-xs text-gray-500">
              <div className="truncate max-w-md">
                <span className="font-semibold text-gray-700">URL Gambar: </span>
                <span className="font-mono text-gray-600">{imageUrl}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="btn-primary text-xs py-1.5 px-4"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}