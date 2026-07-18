import React, { useEffect } from 'react';
import { X, Sparkles, Award, CheckCircle2, AlertTriangle } from 'lucide-react';

export type ToastKind = 'success' | 'info' | 'achievement' | 'warn';

export interface ToastMessage {
  id: string;
  title: string;
  body?: string;
  kind?: ToastKind;
}

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const iconFor = (kind: ToastKind = 'info') => {
  switch (kind) {
    case 'success':
      return <CheckCircle2 size={14} className="text-rpg-green" />;
    case 'achievement':
      return <Award size={14} className="text-rpg-gold" />;
    case 'warn':
      return <AlertTriangle size={14} className="text-rpg-red" />;
    default:
      return <Sparkles size={14} className="text-rpg-blue" />;
  }
};

const borderFor = (kind: ToastKind = 'info') => {
  switch (kind) {
    case 'success':
      return 'border-rpg-green';
    case 'achievement':
      return 'border-rpg-gold';
    case 'warn':
      return 'border-rpg-red';
    default:
      return 'border-rpg-borderActive';
  }
};

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="fixed bottom-4 right-4 z-[10000] flex flex-col gap-2 max-w-sm w-[min(100vw-2rem,22rem)] pointer-events-none"
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({
  toast,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const kind = toast.kind ?? 'info';

  return (
    <div
      className={`pointer-events-auto toast-slide-in bg-rpg-panel border-4 ${borderFor(kind)} shadow-pixel p-3 flex gap-3 items-start`}
      role="status"
    >
      <div className="mt-0.5 shrink-0">{iconFor(kind)}</div>
      <div className="flex-1 min-w-0">
        <div className="font-retro text-[8px] text-rpg-gold uppercase tracking-wide">{toast.title}</div>
        {toast.body && (
          <p className="font-mono text-[11px] text-rpg-text leading-snug mt-1">{toast.body}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="text-rpg-textMuted hover:text-white shrink-0"
        aria-label="Dismiss"
      >
        <X size={12} />
      </button>
    </div>
  );
};
