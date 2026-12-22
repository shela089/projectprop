"use client";

import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ToastStack() {
  const { toasts, dismissToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "animate-soft-in flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-lg backdrop-blur-sm",
            toast.variant === "success"
              ? "border-[#c7ddc9] bg-[#f7fbf7]/95 text-[#234d2c]"
              : toast.variant === "warning"
              ? "border-[#e6d1aa] bg-[#fcf9f2]/95 text-[#7a4f13]"
              : toast.variant === "error"
              ? "border-[#e6c4be] bg-[#fcf4f2]/95 text-[#8a291c]"
              : "border-[#d8d0c2] bg-[#fcfbf8]/95 text-[#302720]"
          )}
        >
          {toast.variant === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2d703e]" />
          ) : toast.variant === "warning" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b0741f]" />
          ) : toast.variant === "error" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b83928]" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7a6a58]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold leading-snug">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[12px] opacity-80">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-lg p-1 opacity-60 transition hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
