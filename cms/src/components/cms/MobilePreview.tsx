"use client";
import { useState } from "react";
import {
  Home, Bell, QrCode, User, LogOut, ArrowLeftRight, Wallet,
  PiggyBank, Send, CreditCard, Leaf, ChevronLeft, ChevronRight
} from "lucide-react";

interface BannerItem {
  id?: number;
  title?: string;
  description?: string;
  image_url?: string;
  is_active?: boolean;
}

interface MobilePreviewProps {
  mode: "carousel" | "terms";
  banners?: BannerItem[];
  termsTitle?: string;
  termsContent?: string;
  termsCategory?: string;
  resolveImageUrl?: (url?: string) => string;
}

export default function MobilePreview({
  mode,
  banners = [],
  termsTitle = "Syarat & Ketentuan",
  termsContent = "",
  termsCategory = "",
  resolveImageUrl = (u) => u || "",
}: MobilePreviewProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const activeBanners = banners.filter((b) => b.image_url);
  const safeIdx = activeBanners.length > 0 ? slideIdx % activeBanners.length : 0;
  const currentBanner = activeBanners[safeIdx];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Preview Mobile</h3>
          <p className="text-[11px] text-gray-400">iPhone 15 · 393 × 852 pt</p>
        </div>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-50 text-[#990000]">
          Live
        </span>
      </div>

      {/* iPhone Frame */}
      <div className="mx-auto w-[280px] rounded-[36px] border-[7px] border-gray-900 bg-gray-50 shadow-xl overflow-hidden flex flex-col h-[540px]">
        {/* Dynamic Island / Status Bar */}
        <div className="bg-[#990000] text-white px-5 pt-2.5 pb-2 flex items-center justify-between text-[10px] font-medium flex-shrink-0">
          <span>09:41</span>
          <div className="w-16 h-3.5 bg-black rounded-full" />
          <span>5G 100%</span>
        </div>

        {mode === "carousel" ? (
          <>
            {/* App Header + Balance Card */}
            <div className="bg-gradient-to-b from-[#990000] to-[#B80000] px-4 pt-2 pb-5 text-white flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <img src="/images/top-logo.png" alt="TOP" className="w-5 h-5 rounded bg-white p-0.5 object-contain" />
                  <span className="text-xs font-bold tracking-wide">TOP Mobile Banking</span>
                </div>
                <Bell size={14} className="text-white/90" />
              </div>

              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 border border-white/15">
                <p className="text-[10px] text-white/80">Tabungan Utama · 0123456789</p>
                <p className="text-base font-bold mt-0.5">Rp 25.450.000</p>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5 bg-gray-50">
              {/* Layanan Shortcuts */}
              <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
                <p className="text-[11px] font-semibold text-gray-800 mb-2.5">Layanan</p>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  {[
                    { label: "Transfer", icon: ArrowLeftRight },
                    { label: "Pinjaman", icon: Wallet },
                    { label: "Deposito", icon: PiggyBank },
                    { label: "Pindah Dana", icon: Send },
                    { label: "Tabungan Baru", icon: CreditCard },
                    { label: "Go Green", icon: Leaf },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-xl bg-red-50 text-[#990000] flex items-center justify-center">
                        <item.icon size={14} />
                      </div>
                      <span className="text-[9px] font-medium text-gray-600 leading-tight">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Carousel Section */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[11px] font-semibold text-gray-800">Info & Promo</p>
                  {activeBanners.length > 1 && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSlideIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)}
                        className="p-0.5 rounded bg-white border border-gray-200 text-gray-500 hover:text-gray-800"
                      >
                        <ChevronLeft size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((prev) => (prev + 1) % activeBanners.length)}
                        className="p-0.5 rounded bg-white border border-gray-200 text-gray-500 hover:text-gray-800"
                      >
                        <ChevronRight size={11} />
                      </button>
                    </div>
                  )}
                </div>

                {currentBanner ? (
                  <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
                    <img
                      src={resolveImageUrl(currentBanner.image_url)}
                      alt={currentBanner.title || "Banner"}
                      className="w-full h-[106px] object-cover"
                    />
                    {currentBanner.title && (
                      <div className="px-2.5 py-1.5 bg-white">
                        <p className="text-[10px] font-semibold text-gray-800 truncate">{currentBanner.title}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-[106px] rounded-xl border border-dashed border-gray-300 bg-white flex items-center justify-center text-[10px] text-gray-400">
                    Belum ada banner aktif
                  </div>
                )}

                {activeBanners.length > 1 && (
                  <div className="flex justify-center gap-1 mt-2">
                    {activeBanners.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === safeIdx ? "w-4 bg-[#990000]" : "w-1.5 bg-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="bg-white border-t border-gray-200 px-2 py-2 grid grid-cols-5 text-center flex-shrink-0">
              {[
                { label: "Beranda", icon: Home, active: true },
                { label: "Notifikasi", icon: Bell, active: false },
                { label: "QRIS", icon: QrCode, active: false },
                { label: "Akun", icon: User, active: false },
                { label: "Keluar", icon: LogOut, active: false },
              ].map((nav) => (
                <div key={nav.label} className="flex flex-col items-center gap-0.5">
                  <nav.icon size={13} className={nav.active ? "text-[#990000]" : "text-gray-400"} />
                  <span className={`text-[8px] font-medium ${nav.active ? "text-[#990000]" : "text-gray-400"}`}>
                    {nav.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Terms & Conditions Preview Mode */
          <div className="flex-1 flex flex-col bg-white overflow-hidden">
            <div className="bg-[#990000] text-white px-4 py-3 flex items-center gap-2 flex-shrink-0">
              <ChevronLeft size={16} />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{termsTitle || "Syarat & Ketentuan"}</p>
                {termsCategory && (
                  <p className="text-[9px] text-white/75 truncate">{termsCategory}</p>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 text-[11px] text-gray-700 leading-relaxed">
              {termsContent ? (
                <div
                  className="wysiwyg-content text-[11px]"
                  dangerouslySetInnerHTML={{ __html: termsContent }}
                />
              ) : (
                <p className="text-gray-400 italic text-center mt-10">
                  Konten syarat & ketentuan akan tampil di sini.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
