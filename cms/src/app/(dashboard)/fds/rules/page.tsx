"use client";
import Topbar from "@/components/layout/Topbar";
import ParamListTab from "@/components/fds/ParamListTab";

export default function FDSRulesPage() {
  return (
    <div>
      <Topbar title="Aturan Keamanan Transaksi" subtitle="Kelola aturan dan ambang batas keamanan akun, transaksi, jaringan & integritas" />
      <div className="p-6">
        <ParamListTab />
      </div>
    </div>
  );
}
