import { Check, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] max-w-sm w-[calc(100%-2.5rem)] toast-enter"
    >
      <div className="bg-[#1F1C22] text-white border border-white/15 border-l-0 shadow-[var(--shadow-modal)] rounded-[4px] px-4 py-3.5 flex items-start gap-3">
        <span className="mt-0.5 text-[#F3BF4C] shrink-0">
          {toast.tone === 'success' ? (
            <Check className="w-4 h-4" strokeWidth={2.5} />
          ) : (
            <Info className="w-4 h-4" />
          )}
        </span>
        <p className="text-xs sm:text-sm leading-snug text-white/95 flex-1">
          {toast.text}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-white/60 hover:text-white transition-colors min-w-[28px] min-h-[28px] flex items-center justify-center -mr-1 -my-1 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
