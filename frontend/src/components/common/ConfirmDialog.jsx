import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onClose,
  loading = false,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose?.();
    }
  };

  const confirmClasses =
    variant === 'danger'
      ? 'bg-[#DC2626] hover:bg-red-700 text-white'
      : 'bg-[#4F46E5] hover:bg-[#4338CA] text-white';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={handleBackdropClick}
      closedby="any"
    >
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-lg p-6 max-w-md mx-auto">
        <div className="flex items-start justify-between gap-4 mb-2.5">
          <h1 id="confirm-dialog-title" className="text-lg font-semibold text-[#0F172A]">
            {title}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-[#475569] mb-6 leading-relaxed">{message}</p>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2.5 rounded-[10px] text-sm font-medium min-h-[44px] disabled:opacity-60 transition-colors ${confirmClasses}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
