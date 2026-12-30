import { AlertTriangle, RotateCw, X } from 'lucide-react';

interface ErrorAlertProps {
  title: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorAlert({ title, message, onRetry, onDismiss }: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-rose-900 sm:flex-row sm:items-center dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-100"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={19}
          className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
        />
        <div>
          <h4 className="text-sm font-bold">{title}</h4>
          <p className="text-xs text-rose-700 dark:text-rose-300">{message}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400 dark:hover:text-slate-950"
          >
            <RotateCw size={13} />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-rose-600 transition hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
