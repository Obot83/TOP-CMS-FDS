"use client";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { ROLE_LABELS, normalizeRole } from "@/lib/rbac";

interface Props {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export default function Topbar({ title, subtitle, children }: Props) {
  const [username, setUsername] = useState("Administrator");
  const [roleLabel, setRoleLabel] = useState("Super Admin TI");

  useEffect(() => {
    const user = Cookies.get("cms_username");
    const role = Cookies.get("cms_role");
    if (user) setUsername(user);
    if (role) setRoleLabel(ROLE_LABELS[normalizeRole(role)]);
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
      <div>
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {children}
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full">
          <span className="font-semibold text-gray-800">{username}</span>
          <span>•</span>
          <span>{roleLabel}</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-[#990000] flex items-center justify-center text-white text-xs font-bold">
          {username[0]?.toUpperCase() ?? "A"}
        </div>
      </div>
    </header>
  );
}
