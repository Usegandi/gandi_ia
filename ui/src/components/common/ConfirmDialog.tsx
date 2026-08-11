import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  variant?: "default" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  icon,
  loading = false,
  variant = "default",
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  const accentBar =
    variant === "danger"
      ? "bg-gradient-to-r from-red-400 via-red-500 to-rose-500"
      : "bg-gradient-to-r from-cyan-400 via-[#00C5D0] to-emerald-400";
  const iconWrap =
    variant === "danger"
      ? "bg-gradient-to-tr from-red-50 to-rose-50 border-red-100 text-red-500"
      : "bg-gradient-to-tr from-cyan-50 to-emerald-50 border-cyan-100 text-[#00C5D0]";
  const confirmBtn =
    variant === "danger"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-[#00C5D0] hover:bg-[#00B0BB]";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="presentation"
      onClick={loading ? undefined : onCancel}
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-900/10 border border-slate-100 overflow-hidden animate-in zoom-in-95 fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`h-1.5 ${accentBar}`} />

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-8 pt-8 pb-6 text-center">
          {icon && (
            <div className={`mx-auto mb-5 w-14 h-14 rounded-2xl border flex items-center justify-center shadow-sm ${iconWrap}`}>
              {icon}
            </div>
          )}

          <h2 id="confirm-dialog-title" className="text-xl font-bold text-slate-800 mb-2">
            {title}
          </h2>
          <p id="confirm-dialog-description" className="text-sm text-slate-500 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 h-11 rounded-full border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 h-11 rounded-full text-sm font-bold text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2 ${confirmBtn}`}
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
