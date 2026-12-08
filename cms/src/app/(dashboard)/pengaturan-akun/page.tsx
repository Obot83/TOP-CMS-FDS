"use client";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Topbar from "@/components/layout/Topbar";
import { ROLE_LABELS, normalizeRole } from "@/lib/rbac";
import { Eye, EyeOff, Lock, UserCheck } from "lucide-react";
import { toast } from "sonner";

export default function PengaturanAkunPage() {
  const [username, setUsername] = useState("Administrator");
  const [roleLabel, setRoleLabel] = useState("Super Admin TI");

  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confPass, setConfPass] = useState("");
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);

  useEffect(() => {
    setUsername(Cookies.get("cms_username") ?? "Administrator");
    setRoleLabel(ROLE_LABELS[normalizeRole(Cookies.get("cms_role"))]);
  }, []);

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPass || !newPass || !confPass) {
      toast.error("Semua kolom password wajib diisi");
      return;
    }
    if (newPass.length < 8) {
      toast.error("Password baru minimal 8 karakter");
      return;
    }
    if (newPass !== confPass) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }
    toast.success("Permintaan ubah password telah dicatat");
    setCurrPass("");
    setNewPass("");
    setConfPass("");
  };

  return (
    <div>
      <Topbar
        title="Pengaturan Akun"
        subtitle="Kelola informasi profil dan keamanan akun administrator."
      />

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Profil Administrator */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
            <div className="p-2 rounded-xl bg-red-50 text-[#990000]">
              <UserCheck size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Profil Administrator</h2>
              <p className="text-xs text-gray-500">Informasi identitas akun yang sedang masuk.</p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Nama Lengkap</label>
              <div className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 text-gray-800 font-medium">
                {username}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Username</label>
              <div className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 font-mono text-gray-800">
                {username}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Email</label>
              <div className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 text-gray-800">
                {username.toLowerCase()}@topmbanking.co.id
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 block mb-1">Peran</label>
              <div className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 text-[#990000] font-semibold">
                {roleLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Ubah Password */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-4">
            <div className="p-2 rounded-xl bg-red-50 text-[#990000]">
              <Lock size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Ubah Password</h2>
              <p className="text-xs text-gray-500">Gunakan password yang kuat untuk keamanan akun.</p>
            </div>
          </div>

          <form onSubmit={handleSavePassword} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  type={showCurr ? "text" : "password"}
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                  placeholder="Masukkan password saat ini"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurr(!showCurr)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurr ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1.5">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showConf ? "text" : "password"}
                  value={confPass}
                  onChange={(e) => setConfPass(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#990000]/20 focus:border-[#990000]"
                />
                <button
                  type="button"
                  onClick={() => setShowConf(!showConf)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConf ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" className="btn-primary rounded-xl text-sm px-5 py-2.5">
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
