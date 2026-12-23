import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, PenSquare, Sparkles } from 'lucide-react';
import { blogApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import BlogCard from '../components/BlogCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import CategoryFilter from '../components/CategoryFilter.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

const PAGE_SIZE = 9;

export default function ExplorePage() {
  const { isAuthenticated } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await blogApi.getPublished({
        page,
        limit: PAGE_SIZE,
        search: activeSearch,
        category: selectedCategory === 'All' ? '' : selectedCategory,
      });
      setBlogs(data.blogs || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load blog posts right now.');
    } finally {
      setLoading(false);
    }
  }, [activeSearch, page, selectedCategory]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const handleSearchSubmit = () => {
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearch('');
    setPage(1);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setActiveSearch('');
    setSelectedCategory('All');
    setPage(1);
  };

  const hasActiveFilters = Boolean(activeSearch || selectedCategory !== 'All');

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section
        className="rounded-3xl border px-6 py-8 sm:px-10 sm:py-10 shadow-xs"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--cb-accent-soft)',
                color: 'var(--cb-accent-text)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Cloudberry Community
            </span>
            <h1
              className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight"
              style={{ color: 'var(--cb-text)' }}
            >
              Stories, ideas &amp; cozy notes
            </h1>
            <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--cb-text-muted)' }}>
              Discover published posts from writers across the Cloudberry community, filter by
              topic, and join the conversation.
            </p>
          </div>

          <div className="shrink-0">
            {isAuthenticated ? (
              <Link
                to="/write"
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                <PenSquare className="h-4 w-4" />
                Write a story
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                Start writing
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Search & Category Controls */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            onClear={handleClearSearch}
          />
        </div>

        <CategoryFilter selected={selectedCategory} onSelect={handleCategorySelect} />
      </section>

      {/* Blog Grid */}
      {loading ? (
        <LoadingState message="Loading published stories..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchBlogs} />
      ) : blogs.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={hasActiveFilters ? 'No matching posts found' : 'No published posts yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords or switching back to All categories.'
              : 'Once authors publish their first stories, they will appear right here.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-2xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                Clear filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between rounded-2xl border px-4 py-3"
              style={{
                backgroundColor: 'var(--cb-surface)',
                borderColor: 'var(--cb-border)',
              }}
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-45"
                style={{
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text)',
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <span className="text-xs font-medium" style={{ color: 'var(--cb-text-muted)' }}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} posts)
              </span>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-45"
                style={{
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text)',
                }}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
