import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, LogIn, MessageCircle, Send } from 'lucide-react';
import { commentApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import CommentItem from './CommentItem.jsx';
import LoadingState from './LoadingState.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';

const MAX_COMMENT_LENGTH = 1000;

export default function CommentSection({ blogId }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newContent, setNewContent] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await commentApi.getForBlog(blogId);
      setComments(data.comments || []);
    } catch (err) {
      setError(err.message || 'Unable to load comments right now.');
    } finally {
      setLoading(false);
    }
  }, [blogId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleCreateComment = async (e) => {
    e.preventDefault();
    const trimmed = newContent.trim();

    if (!trimmed) {
      setFormError('Please write a comment before submitting.');
      return;
    }

    if (trimmed.length > MAX_COMMENT_LENGTH) {
      setFormError(`Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const data = await commentApi.create(blogId, trimmed);
      if (data?.comment) {
        setComments((prev) => [data.comment, ...prev]);
      } else {
        await fetchComments();
      }
      setNewContent('');
    } catch (err) {
      setFormError(err.message || 'Unable to post your comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = async (commentId, content) => {
    const data = await commentApi.update(commentId, content);
    if (data?.comment) {
      setComments((prev) =>
        prev.map((item) => (item._id === commentId ? data.comment : item))
      );
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.remove(commentId);
      setComments((prev) => prev.filter((item) => item._id !== commentId));
    } catch (err) {
      setError(err.message || 'Unable to delete comment.');
      throw err;
    }
  };

  return (
    <section className="mt-10 space-y-6" aria-labelledby="comments-heading">
      <div className="flex items-center justify-between">
        <h2
          id="comments-heading"
          className="flex items-center gap-2 text-xl font-bold"
          style={{ color: 'var(--cb-text)' }}
        >
          <MessageCircle className="h-5 w-5" style={{ color: 'var(--cb-accent)' }} />
          Comments ({comments.length})
        </h2>
      </div>

      {/* Composer or Guest Login Prompt */}
      {isAuthenticated ? (
        <form
          onSubmit={handleCreateComment}
          className="rounded-3xl border p-5 shadow-xs space-y-3"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          <label
            htmlFor="new-comment"
            className="block text-sm font-semibold"
            style={{ color: 'var(--cb-text)' }}
          >
            Add a comment as {user?.name}
          </label>
          <textarea
            id="new-comment"
            rows={3}
            value={newContent}
            onChange={(e) => {
              setNewContent(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Share your thoughts kindly..."
            className="w-full rounded-2xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
            style={{
              backgroundColor: 'var(--cb-bg)',
              borderColor: 'var(--cb-border)',
              color: 'var(--cb-text)',
              '--tw-ring-color': 'var(--cb-accent-soft)',
            }}
          />

          <ErrorMessage message={formError} />

          <div className="flex items-center justify-between gap-3">
            <span
              className={`text-xs ${
                newContent.trim().length > MAX_COMMENT_LENGTH
                  ? 'text-rose-600 font-semibold'
                  : ''
              }`}
              style={
                newContent.trim().length <= MAX_COMMENT_LENGTH
                  ? { color: 'var(--cb-text-muted)' }
                  : undefined
              }
            >
              {newContent.trim().length} / {MAX_COMMENT_LENGTH}
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60"
              style={{ backgroundColor: 'var(--cb-accent)' }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Post comment
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border p-5"
          style={{
            backgroundColor: 'var(--cb-surface-soft)',
            borderColor: 'var(--cb-border)',
          }}
        >
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--cb-text)' }}>
              Want to join the conversation?
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--cb-text-muted)' }}>
              Log in or create a Cloudberry account to leave a comment.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              state={{ from: location }}
              className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: 'var(--cb-accent)' }}
            >
              <LogIn className="h-3.5 w-3.5" />
              Log in
            </Link>
            <Link
              to="/register"
              state={{ from: location }}
              className="rounded-2xl border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--cb-surface)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
              }}
            >
              Register
            </Link>
          </div>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <LoadingState message="Loading comments..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchComments} />
      ) : comments.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="No comments yet"
          description="Be the first to share a thoughtful note on this post."
        />
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              currentUserId={user?.id}
              onUpdate={handleUpdateComment}
              onDelete={handleDeleteComment}
            />
          ))}
        </div>
      )}
    </section>
  );
}
