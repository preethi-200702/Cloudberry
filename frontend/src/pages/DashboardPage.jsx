import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Eye,
  FileText,
  Loader2,
  Pencil,
  PenSquare,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { blogApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/formatters.js';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function DashboardPage() {
  const { user } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'published' | 'draft'

  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [actionBanner, setActionBanner] = useState('');

  const fetchMyBlogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await blogApi.getMyBlogs();
      setBlogs(data.blogs || []);
    } catch (err) {
      setError(err.message || 'Unable to load your workspace posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyBlogs();
  }, [fetchMyBlogs]);

  const stats = useMemo(() => {
    const published = blogs.filter((b) => b.status === 'published').length;
    const drafts = blogs.filter((b) => b.status === 'draft').length;
    return {
      total: blogs.length,
      published,
      drafts,
    };
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    if (activeTab === 'published') return blogs.filter((b) => b.status === 'published');
    if (activeTab === 'draft') return blogs.filter((b) => b.status === 'draft');
    return blogs;
  }, [activeTab, blogs]);

  const handleToggleStatus = async (blog) => {
    const nextStatus = blog.status === 'published' ? 'draft' : 'published';
    setBusyId(blog._id);
    setActionBanner('');
    setError('');

    try {
      const data = await blogApi.update(blog._id, { status: nextStatus });
      if (data?.blog) {
        setBlogs((prev) => prev.map((item) => (item._id === blog._id ? data.blog : item)));
      }
      setActionBanner(
        nextStatus === 'published'
          ? `"${blog.title}" is now published!`
          : `"${blog.title}" moved back to drafts.`
      );
    } catch (err) {
      setError(err.message || 'Unable to update post status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBlog = async (blog) => {
    setBusyId(blog._id);
    setActionBanner('');
    setError('');

    try {
      await blogApi.remove(blog._id);
      setBlogs((prev) => prev.filter((item) => item._id !== blog._id));
      setConfirmDeleteId(null);
      setActionBanner(`"${blog.title}" was deleted.`);
    } catch (err) {
      setError(err.message || 'Unable to delete post.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section
        className="rounded-3xl border p-6 sm:p-8 shadow-xs"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--cb-accent-soft)',
                color: 'var(--cb-accent-text)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Personal Workspace
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold" style={{ color: 'var(--cb-text)' }}>
              Welcome back, {user?.name || 'Writer'}
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
              Manage your published stories, polish private drafts, and track your writing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/write"
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
              style={{ backgroundColor: 'var(--cb-accent)' }}
            >
              <PenSquare className="h-4 w-4" />
              Write a Blog
            </Link>
            <button
              type="button"
              onClick={() => setActiveTab('draft')}
              className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--cb-surface-soft)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
              }}
            >
              <FileText className="h-4 w-4" />
              View Drafts
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium transition hover:opacity-85"
              style={{
                backgroundColor: 'var(--cb-surface)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text-muted)',
              }}
            >
              <Compass className="h-4 w-4" />
              Explore
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Posts', value: stats.total, icon: BookOpen },
          { label: 'Published', value: stats.published, icon: Send },
          { label: 'Private Drafts', value: stats.drafts, icon: FileText },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-3xl border p-5 shadow-xs flex items-center justify-between"
              style={{
                backgroundColor: 'var(--cb-surface)',
                borderColor: 'var(--cb-border)',
              }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--cb-text-muted)' }}>
                  {stat.label}
                </p>
                <p className="mt-1 text-3xl font-bold" style={{ color: 'var(--cb-text)' }}>
                  {stat.value}
                </p>
              </div>
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'var(--cb-accent-soft)',
                  color: 'var(--cb-accent)',
                }}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Filter Tabs & Feedback */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex rounded-2xl border p-1"
            style={{
              backgroundColor: 'var(--cb-surface)',
              borderColor: 'var(--cb-border)',
            }}
            role="tablist"
            aria-label="Filter your posts"
          >
            {[
              { id: 'all', label: `All (${stats.total})` },
              { id: 'published', label: `Published (${stats.published})` },
              { id: 'draft', label: `Drafts (${stats.drafts})` },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold transition"
                  style={
                    isActive
                      ? { backgroundColor: 'var(--cb-accent)', color: '#ffffff' }
                      : { color: 'var(--cb-text-muted)' }
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {actionBanner && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {actionBanner}
          </div>
        )}

        <ErrorMessage message={error} onRetry={fetchMyBlogs} />

        {loading ? (
          <LoadingState message="Loading your posts..." />
        ) : filteredBlogs.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={
              activeTab === 'draft'
                ? 'No private drafts yet'
                : activeTab === 'published'
                  ? 'No published posts yet'
                  : 'Your workspace is ready for your first story'
            }
            description={
              activeTab === 'all'
                ? 'Start a draft or publish a story to see it appear here.'
                : 'Switch tabs or write a new post to get started.'
            }
            action={
              <Link
                to="/write"
                className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                <PenSquare className="h-4 w-4" />
                Write a Blog
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredBlogs.map((blog) => {
              const isBusy = busyId === blog._id;
              const isConfirmingDelete = confirmDeleteId === blog._id;
              const isPublished = blog.status === 'published';

              return (
                <div
                  key={blog._id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border p-5 shadow-xs transition hover:shadow-sm"
                  style={{
                    backgroundColor: 'var(--cb-surface)',
                    borderColor: 'var(--cb-border)',
                  }}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={
                          isPublished
                            ? {
                                backgroundColor: 'var(--cb-accent-soft)',
                                color: 'var(--cb-accent-text)',
                              }
                            : {
                                backgroundColor: 'var(--cb-surface-soft)',
                                color: 'var(--cb-text-muted)',
                              }
                        }
                      >
                        {isPublished ? 'Published' : 'Private Draft'}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--cb-bg)',
                          color: 'var(--cb-text-muted)',
                        }}
                      >
                        {blog.category || 'General'}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--cb-text-muted)' }}>
                        Updated {formatDate(blog.updatedAt || blog.createdAt)}
                      </span>
                    </div>

                    <Link
                      to={`/blog/${blog._id}`}
                      className="block truncate text-base sm:text-lg font-bold hover:underline"
                      style={{ color: 'var(--cb-text)' }}
                    >
                      {blog.title}
                    </Link>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/blog/${blog._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                      style={{
                        borderColor: 'var(--cb-border)',
                        color: 'var(--cb-text)',
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {isPublished ? 'View' : 'Preview'}
                    </Link>

                    <Link
                      to={`/edit/${blog._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                      style={{
                        borderColor: 'var(--cb-border)',
                        color: 'var(--cb-text)',
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(blog)}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                      style={{ backgroundColor: 'var(--cb-accent)' }}
                    >
                      {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                      {isPublished ? 'Move to Draft' : 'Publish'}
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteBlog(blog)}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border px-2.5 py-1.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--cb-border)',
                            color: 'var(--cb-text-muted)',
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(blog._id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                        aria-label={`Delete ${blog.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
