import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-center ${
        fullScreen ? 'min-h-[60vh]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
          color: 'var(--cb-accent)',
        }}
      >
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--cb-text-muted)' }}>
        {message}
      </p>
    </div>
  );
}
