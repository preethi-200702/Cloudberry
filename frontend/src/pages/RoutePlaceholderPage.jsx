import { Sparkles } from 'lucide-react';

export default function RoutePlaceholderPage({ title, subtitle }) {
  return (
    <div
      className="rounded-3xl border p-8 text-center shadow-sm"
      style={{
        backgroundColor: 'var(--cb-surface)',
        borderColor: 'var(--cb-border)',
      }}
    >
      <div
        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{
          backgroundColor: 'var(--cb-accent-soft)',
          color: 'var(--cb-accent)',
        }}
      >
        <Sparkles className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold" style={{ color: 'var(--cb-text)' }}>
        {title}
      </h1>
      <p className="mt-1.5 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
        {subtitle}
      </p>
    </div>
  );
}
