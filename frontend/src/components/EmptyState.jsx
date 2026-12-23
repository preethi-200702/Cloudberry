import { Sparkles } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Sparkles,
  title = 'Nothing here yet',
  description = '',
  action = null,
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-3xl border px-6 py-12 text-center shadow-sm"
      style={{
        backgroundColor: 'var(--cb-surface)',
        borderColor: 'var(--cb-border)',
      }}
    >
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{
          backgroundColor: 'var(--cb-accent-soft)',
          color: 'var(--cb-accent-text)',
        }}
      >
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold" style={{ color: 'var(--cb-text)' }}>
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm" style={{ color: 'var(--cb-text-muted)' }}>
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
