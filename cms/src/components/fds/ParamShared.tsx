"use client";
import { Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const TH = "px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider";

export function Toggle({ on, onClick, disabled }: { on: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} title={on ? "Aktif" : "Nonaktif"}
      className={cn("w-11 h-6 rounded-full transition-colors relative flex-shrink-0", on ? "bg-primary-500" : "bg-gray-200")}>
      <span className={cn("absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow transition-transform",
        on ? "translate-x-[22px]" : "translate-x-0.5")} />
    </button>
  );
}

export function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "col-span-2" : undefined}>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, onSave, saving, children }: {
  title: string; onClose: () => void; onSave: () => void; saving: boolean; children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={18} /></button>
        </div>
        <div className="px-6 overflow-y-auto">{children}</div>
        <div className="flex gap-3 p-6">
          <button onClick={onClose} className="btn-secondary flex-1">Batal</button>
          <button onClick={onSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {saving && <Loader2 size={14} className="animate-spin" />}
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
