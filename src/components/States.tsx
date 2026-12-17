import type { ReactNode } from 'react';

export function Loading({ label = 'กำลังโหลด...' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-3 py-16 text-neutral-400">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-red-500 border-t-transparent motion-reduce:animate-none" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="กำลังโหลดรายการ" className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-neutral-800 motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export function Empty({ icon, title, hint, action }: { icon: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-neutral-700 bg-neutral-900 px-6 py-12 text-center">
      <span aria-hidden className="text-5xl">
        {icon}
      </span>
      <p className="text-lg font-semibold text-neutral-100">{title}</p>
      {hint && <p className="text-neutral-400">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-900/60 bg-red-950/50 px-6 py-10 text-center">
      <span aria-hidden className="text-4xl">
        😕
      </span>
      <p className="font-medium text-red-300">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary">
          ลองใหม่
        </button>
      )}
    </div>
  );
}

export function InlineError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-950/50 px-4 py-3 text-sm text-red-300">
      {message}
    </p>
  );
}
