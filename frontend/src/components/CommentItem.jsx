import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, Pencil, Trash2, X } from 'lucide-react';
import { formatDate } from '../utils/formatters.js';
import Avatar from './Avatar.jsx';

const MAX_COMMENT_LENGTH = 1000;

export default function CommentItem({
  comment,
  currentUserId,
  onUpdate,
  onDelete,
}) {
  const author = comment.author || {};
  const isOwner = Boolean(
    currentUserId && (author._id === currentUserId || author.id === currentUserId)
  );
  const wasEdited =
    comment.updatedAt &&
    comment.createdAt &&
    new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() > 1000;

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content || '');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleStartEdit = () => {
    setEditContent(comment.content || '');
    setEditError('');
    setIsEditing(true);
    setConfirmingDelete(false);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmed = editContent.trim();

    if (!trimmed) {
      setEditError('Comment cannot be empty.');
      return;
    }

    if (trimmed.length > MAX_COMMENT_LENGTH) {
      setEditError(`Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setSaving(true);
    setEditError('');
    try {
      await onUpdate(comment._id, trimmed);
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message || 'Unable to update comment.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(comment._id);
    } catch {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <div
      className="rounded-2xl border p-4 transition"
      style={{
        backgroundColor: 'var(--cb-surface)',
        borderColor: 'var(--cb-border)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Author Info */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar src={author.profileImage} name={author.name} size="md" />

          <div className="min-w-0">
            {author._id ? (
              <Link
                to={`/author/${author._id}`}
                className="block truncate text-sm font-semibold hover:underline"
                style={{ color: 'var(--cb-text)' }}
              >
                {author.name || 'User'}
              </Link>
            ) : (
              <span className="block truncate text-sm font-semibold" style={{ color: 'var(--cb-text)' }}>
                {author.name || 'User'}
              </span>
            )}
            <p className="text-xs" style={{ color: 'var(--cb-text-muted)' }}>
              {formatDate(comment.createdAt)}
              {wasEdited ? ' · edited' : ''}
            </p>
          </div>
        </div>

        {/* Owner Actions */}
        {isOwner && !isEditing && (
          <div className="flex items-center gap-1.5 shrink-0">
            {confirmingDelete ? (
              <>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Confirm'}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-xl border px-2.5 py-1 text-xs font-medium"
                  style={{
                    borderColor: 'var(--cb-border)',
                    color: 'var(--cb-text-muted)',
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="rounded-xl p-1.5 transition hover:opacity-75"
                  style={{ color: 'var(--cb-text-muted)' }}
                  aria-label="Edit comment"
                  title="Edit comment"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="rounded-xl p-1.5 text-rose-500 transition hover:bg-rose-50"
                  aria-label="Delete comment"
                  title="Delete comment"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Content or Edit Form */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="mt-3 space-y-2.5">
          <textarea
            rows={3}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={MAX_COMMENT_LENGTH + 50}
            className="w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2"
            style={{
              backgroundColor: 'var(--cb-bg)',
              borderColor: 'var(--cb-border)',
              color: 'var(--cb-text)',
              '--tw-ring-color': 'var(--cb-accent-soft)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-xs ${
                editContent.trim().length > MAX_COMMENT_LENGTH ? 'text-rose-600 font-medium' : ''
              }`}
              style={
                editContent.trim().length <= MAX_COMMENT_LENGTH
                  ? { color: 'var(--cb-text-muted)' }
                  : undefined
              }
            >
              {editContent.trim().length} / {MAX_COMMENT_LENGTH}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text-muted)',
                }}
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Save
              </button>
            </div>
          </div>

          {editError && <p className="text-xs text-rose-600">{editError}</p>}
        </form>
      ) : (
        <p
          className="mt-2.5 whitespace-pre-line text-sm leading-relaxed"
          style={{ color: 'var(--cb-text)' }}
        >
          {comment.content}
        </p>
      )}
    </div>
  );
}
