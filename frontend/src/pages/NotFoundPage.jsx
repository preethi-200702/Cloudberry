import { Link } from 'react-router-dom';
import { CloudOff, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-14 text-center">
      <div
        className="rounded-3xl border p-8 shadow-sm"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: 'var(--cb-accent-soft)',
            color: 'var(--cb-accent)',
          }}
        >
          <CloudOff className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--cb-text)' }}>
          Page not found
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
          The page you are looking for drifted away or does not exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
          style={{ backgroundColor: 'var(--cb-accent)' }}
        >
          <Compass className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    </div>
  );
}
