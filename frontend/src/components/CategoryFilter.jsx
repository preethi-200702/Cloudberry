const DEFAULT_CATEGORIES = [
  'All',
  'General',
  'Technology',
  'Design',
  'Lifestyle',
  'Tutorials',
  'Stories',
];

export default function CategoryFilter({
  categories = DEFAULT_CATEGORIES,
  selected,
  onSelect,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
      {categories.map((category) => {
        const isActive = selected === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={
              isActive
                ? {
                    backgroundColor: 'var(--cb-accent)',
                    borderColor: 'var(--cb-accent)',
                    color: '#ffffff',
                  }
                : {
                    backgroundColor: 'var(--cb-surface)',
                    borderColor: 'var(--cb-border)',
                    color: 'var(--cb-text-muted)',
                  }
            }
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
