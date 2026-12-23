import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, onSubmit, onClear }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex-1">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
        style={{ color: 'var(--cb-text-muted)' }}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search stories by title, category, or tag..."
        aria-label="Search blogs"
        className="w-full rounded-2xl border py-2.5 pl-11 pr-24 text-sm outline-none transition focus:ring-2"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
          color: 'var(--cb-text)',
          '--tw-ring-color': 'var(--cb-accent-soft)',
        }}
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl p-1.5 transition hover:opacity-75"
            style={{ color: 'var(--cb-text-muted)' }}
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
          style={{ backgroundColor: 'var(--cb-accent)' }}
        >
          Search
        </button>
      </div>
    </form>
  );
}
