"use client";
import Topbar from "@/components/layout/Topbar";
import ParamConfigTab from "@/components/fds/ParamConfigTab";

export default function FDSParametersPage() {
  return (
    <div>
      <Topbar title="Konfigurasi Parameter FDS" subtitle="Pengaturan ambang batas parameter global (FDS001–FDS010)" />
      <div className="p-6">
        <ParamConfigTab />
      </div>
    </div>
  );
}
