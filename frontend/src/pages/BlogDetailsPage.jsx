import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CloudOff, EyeOff, Pencil, Tag } from 'lucide-react';
import { blogApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate } from '../utils/formatters.js';
import Avatar from '../components/Avatar.jsx';
import CommentSection from '../components/CommentSection.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function BlogDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const fetchBlog = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    setCoverError(false);

    try {
      const data = await blogApi.getById(id);
      setBlog(data.blog);
    } catch (err) {
      if (err.status === 404 || err.status === 403 || err.status === 400) {
        setNotFound(true);
      } else {
        setError(err.message || 'Unable to load this blog post.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBlog();
  }, [fetchBlog]);

  if (loading) {
    return <LoadingState message="Loading story..." fullScreen />;
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-lg py-12 text-center">
        <div
          className="rounded-3xl border p-8 shadow-sm"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent)',
            }}
          >
            <CloudOff className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--cb-text)' }}>
            Story not found
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
            This post may have been removed, or it is a private draft that is not publicly
            available.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--cb-accent)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: 'var(--cb-text-muted)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
        <ErrorMessage message={error} onRetry={fetchBlog} />
      </div>
    );
  }

  if (!blog) return null;

  const author = blog.author || {};
  const isDraft = blog.status === 'draft';
  const isAuthor = Boolean(
    user?.id && (author._id === user.id || author.id === user.id)
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium transition hover:opacity-80"
          style={{ color: 'var(--cb-text-muted)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        {isAuthor && (
          <Link
            to={`/edit/${blog._id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-85"
            style={{
              backgroundColor: 'var(--cb-surface)',
              borderColor: 'var(--cb-border)',
              color: 'var(--cb-text)',
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit post
          </Link>
        )}
      </div>

      {isDraft && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <EyeOff className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>Draft Preview:</strong> Only you can see this post. Publish it from your
            workspace when you are ready for the community to read and comment.
          </span>
        </div>
      )}

      <article
        className="overflow-hidden rounded-3xl border shadow-sm"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        {blog.coverImage && !coverError && (
          <img
            src={blog.coverImage}
            alt={blog.title}
            onError={() => setCoverError(true)}
            className="max-h-[420px] w-full object-cover"
          />
        )}

        <div className="p-6 sm:p-10">
          {/* Category */}
          <span
            className="inline-block rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent-text)',
            }}
          >
            {blog.category || 'General'}
          </span>

          {/* Title */}
          <h1
            className="mt-4 text-2xl sm:text-4xl font-bold leading-tight tracking-tight"
            style={{ color: 'var(--cb-text)' }}
          >
            {blog.title}
          </h1>

          {/* Author & Date */}
          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b pb-6"
            style={{ borderColor: 'var(--cb-border)' }}
          >
            {author._id ? (
              <Link
                to={`/author/${author._id}`}
                className="flex items-center gap-3 group"
              >
                <Avatar src={author.profileImage} name={author.name} size="lg" />
                <div>
                  <p
                    className="text-sm font-semibold group-hover:underline"
                    style={{ color: 'var(--cb-text)' }}
                  >
                    {author.name || 'Author'}
                  </p>
                  {author.bio && (
                    <p
                      className="line-clamp-1 max-w-xs text-xs"
                      style={{ color: 'var(--cb-text-muted)' }}
                    >
                      {author.bio}
                    </p>
                  )}
                </div>
              </Link>
            ) : (
              <span className="text-sm font-semibold" style={{ color: 'var(--cb-text)' }}>
                Cloudberry Author
              </span>
            )}

            <div
              className="inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: 'var(--cb-text-muted)' }}
            >
              <Calendar className="h-4 w-4" />
              Published {formatDate(blog.createdAt)}
            </div>
          </div>

          {/* Content */}
          <div
            className="mt-7 whitespace-pre-line text-base leading-8"
            style={{ color: 'var(--cb-text)' }}
          >
            {blog.content}
          </div>

          {/* Tags */}
          {Array.isArray(blog.tags) && blog.tags.length > 0 && (
            <div
              className="mt-8 flex flex-wrap gap-2 border-t pt-6"
              style={{ borderColor: 'var(--cb-border)' }}
            >
              {blog.tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--cb-surface-soft)',
                    color: 'var(--cb-text-muted)',
                  }}
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Comments Section (only for published blogs) */}
      {!isDraft && <CommentSection blogId={blog._id} />}
    </div>
  );
}
