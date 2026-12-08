"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { getLandingRoute } from "@/lib/rbac";

const schema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await api.post("/auth/login", data);
      Cookies.set("cms_token", res.data.data.access_token, { expires: 1 });
      Cookies.set("cms_role", res.data.data.role, { expires: 1 });
      Cookies.set("cms_username", res.data.data.username, { expires: 1 });
      toast.success("Login berhasil");
      const target = res.data.data.landing_route || getLandingRoute(res.data.data.role);
      router.push(target);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login gagal");
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden bg-gradient-to-br from-[#A80000] via-[#950000] to-[#6E0000] text-white flex-col justify-between p-10 xl:p-12 select-none">
        {/* Decorative Mobile App Mockups */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Left Tilted Phone Mockup */}
          <div className="absolute -left-12 top-24 w-64 h-[500px] rounded-[36px] border-[6px] border-black/35 bg-white/15 backdrop-blur-[1px] rotate-[-18deg] p-4 shadow-2xl opacity-35">
            <div className="w-16 h-3.5 bg-black/35 rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between text-[11px] font-bold tracking-wide text-white/90 mb-3">
              <span>TOP BANK</span>
              <span className="w-2 h-2 rounded-full bg-white/70" />
            </div>
            <div className="rounded-2xl bg-white/20 p-3.5 mb-4">
              <div className="text-[10px] text-white/75">No. Rekening 0123456789</div>
              <div className="text-lg font-bold mt-1">Rp 320.500.217</div>
              <div className="mt-3 h-2 w-24 rounded bg-white/25" />
            </div>
            <div className="grid grid-cols-4 gap-2.5 mt-4">
              {["Transfer", "Bayar", "Top Up", "QRIS", "Mutasi", "Deposito", "Kartu", "Lainnya"].map((label) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div className="w-9 h-9 rounded-xl bg-white/20" />
                  <span className="text-[8px] text-white/80">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Upright Phone Mockup */}
          <div className="absolute -right-8 top-6 w-64 h-[520px] rounded-[38px] border-[6px] border-black/35 bg-white/15 backdrop-blur-[1px] p-4 shadow-2xl opacity-35">
            <div className="w-16 h-3.5 bg-black/35 rounded-full mx-auto mb-5" />
            <div className="text-center text-xs font-bold leading-snug text-white/90 mb-5">
              Fitur Kebutuhan
              <br />
              Bertransaksi
            </div>
            <div className="grid grid-cols-2 gap-3 px-4 mb-5">
              <div className="w-12 h-12 rounded-full bg-white/20 mx-auto" />
              <div className="w-12 h-12 rounded-full bg-white/20 mx-auto" />
              <div className="col-span-2 w-12 h-10 rounded-lg bg-white/25 mx-auto flex items-center justify-center text-[9px] font-bold">
                QRIS
              </div>
              <div className="w-12 h-12 rounded-full bg-white/20 mx-auto" />
              <div className="w-12 h-12 rounded-full bg-white/20 mx-auto" />
            </div>
            <div className="text-[9px] text-center text-white/75 px-3 mb-4">
              Bertransaksi secara cepat, aman, dan mudah diakses kapan saja.
            </div>
            <div className="space-y-2 px-2">
              <div className="h-7 rounded-lg bg-white/25 flex items-center justify-center text-[9px] font-semibold tracking-wider">
                REGISTRASI
              </div>
              <div className="h-7 rounded-lg bg-white/20 flex items-center justify-center text-[9px] font-semibold tracking-wider">
                BUKA TABUNGAN
              </div>
              <div className="h-7 rounded-lg border border-white/30 flex items-center justify-center text-[9px] font-semibold tracking-wider">
                TAUTKAN AKUN ANDA
              </div>
            </div>
          </div>

          {/* Subtle dark-red vignette overlay so foreground text stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#6E0000]/70 via-[#950000]/30 to-[#A80000]/50" />
        </div>

        {/* Top Brand */}
        <div className="relative z-10">
          <span className="text-sm font-semibold tracking-wide text-white/95">
            TOP Mobile Banking
          </span>
        </div>

        {/* Center Headline */}
        <div className="relative z-10 my-auto max-w-md">
          <h2 className="text-4xl xl:text-[44px] font-bold leading-[1.15] tracking-tight text-white">
            Kelola konten,
            <br />
            hadirkan
            <br />
            pengalaman yang
            <br />
            lebih baik.
          </h2>
          <p className="mt-5 text-sm xl:text-[15px] leading-relaxed text-white/85 max-w-sm">
            Satu ruang untuk mengelola banner Mobile Banking dengan mudah dan aman.
          </p>
        </div>

        {/* Bottom Caption */}
        <div className="relative z-10">
          <span className="text-xs text-white/75 font-medium">
            Content Management System / 2026
          </span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-12 bg-white">
        <div className="w-full max-w-[420px]">
          {/* Brand Logo + Title */}
          <div className="flex items-center gap-3 mb-9">
            <img
              src="/images/top-logo.png"
              alt="TOP Mobile Banking"
              className="w-10 h-10 object-contain"
            />
            <div>
              <div className="text-[15px] font-bold text-gray-900 leading-tight">
                TOP Mobile Banking
              </div>
              <div className="text-xs text-gray-400 mt-0.5">
                Content Management
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">
              Selamat Datang
            </h1>
            <p className="text-sm text-gray-500 mt-1.5">
              Silakan masuk untuk mengakses Dashboard CMS TOP Mobile Banking.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                Username
              </label>
              <input
                {...register("username")}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#990000]/25 focus:border-[#990000] transition-all"
                placeholder="Masukkan username Anda"
              />
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPass ? "text" : "password"}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#990000]/25 focus:border-[#990000] transition-all"
                  placeholder="Masukkan password Anda"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => toast.info("Silakan hubungi administrator IT untuk reset password.")}
                className="text-xs font-semibold text-[#990000] hover:underline"
              >
                Lupa Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#990000] hover:bg-[#7D0000] text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              Masuk
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-7">
            &copy; 2026 TOP Mobile Banking. All Rights Reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
