import * as React from 'react';
import { cn } from '@site/src/lib/utils';

export interface ToastProps {
  message: string;
  visible: boolean;
  onClose?: () => void;
  className?: string;
}

export function Toast({ message, visible, onClose, className }: ToastProps) {
  React.useEffect(() => {
    if (!visible || !onClose) return;
    const timer = setTimeout(onClose, 2000);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-[9999] flex items-center gap-2 rounded-lg border bg-background px-4 py-3 shadow-lg transition-all duration-300',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-emerald-500"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}

export function useToast() {
  const [visible, setVisible] = React.useState(false);
  const [message, setMessage] = React.useState('');

  const show = React.useCallback((msg: string) => {
    setMessage(msg);
    setVisible(true);
  }, []);

  const hide = React.useCallback(() => {
    setVisible(false);
  }, []);

  return { show, hide, message, visible };
}
