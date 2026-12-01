import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ToastMessage } from "../types/sticker";

interface ToastProps {
  toasts: ToastMessage[];
}

export function ToastContainer({ toasts }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-auto max-w-sm pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-toast-in glass-modal rounded-2xl px-4 py-3 flex items-center gap-2.5 text-sm font-medium pointer-events-auto"
          style={{
            borderColor:
              toast.type === "error"
                ? "rgba(239, 68, 68, 0.55)"
                : "rgba(var(--accent-rgb), 0.55)",
            boxShadow:
              toast.type === "error"
                ? "0 14px 32px -10px rgba(239, 68, 68, 0.45), inset 0 1px 0 0 var(--glass-highlight)"
                : "0 14px 32px -10px rgba(var(--accent-rgb), 0.45), inset 0 1px 0 0 var(--glass-highlight)",
          }}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 shrink-0"
              style={{ color: "var(--accent-text)" }}
            />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
