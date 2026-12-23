import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Eye,
  Image as ImageIcon,
  Loader2,
  PenLine,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import ErrorMessage from './ErrorMessage.jsx';

const CATEGORIES = [
  'General',
  'Technology',
  'Design',
  'Lifestyle',
  'Tutorials',
  'Stories',
];

const MAX_TITLE_LENGTH = 150;

export default function BlogEditor({
  initialData = null,
  isEditMode = false,
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [category, setCategory] = useState(initialData?.category || 'General');
  const [tagsInput, setTagsInput] = useState(
    Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : ''
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [previewMode, setPreviewMode] = useState(false);
  const [coverError, setCoverError] = useState(false);

  const [validationError, setValidationError] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(null); // 'draft' | 'published' | null

  const isDirty = useMemo(() => {
    const origTitle = initialData?.title || '';
    const origContent = initialData?.content || '';
    const origCategory = initialData?.category || 'General';
    const origTags = Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : '';
    const origCover = initialData?.coverImage || '';
    return (
      title !== origTitle ||
      content !== origContent ||
      category !== origCategory ||
      tagsInput !== origTags ||
      coverImage !== origCover
    );
  }, [category, content, coverImage, initialData, tagsInput, title]);

  // Warn before leaving the tab with unsaved changes
  useEffect(() => {
    if (!isDirty || submittingStatus) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, submittingStatus]);

  const parsedTags = useMemo(
    () =>
      tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsInput]
  );

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [content]);

  const handleAction = async (targetStatus) => {
    setValidationError('');

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setValidationError('Please enter a blog title.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setValidationError(`Title cannot exceed ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    if (!trimmedContent) {
      setValidationError('Please write some content for your post.');
      return;
    }

    setSubmittingStatus(targetStatus);
    try {
      await onSubmit({
        title: trimmedTitle,
        content: trimmedContent,
        category: category.trim() || 'General',
        tags: parsedTags,
        coverImage: coverImage.trim(),
        status: targetStatus,
      });
    } catch (err) {
      setValidationError(err.message || 'Unable to save blog post.');
    } finally {
      setSubmittingStatus(null);
    }
  };

  const handleCancelClick = () => {
    if (isDirty && !window.confirm('You have unsaved changes. Leave the editor?')) {
      return;
    }
    if (onCancel) onCancel();
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent-text)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isEditMode ? 'Edit Story' : 'New Story'}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold" style={{ color: 'var(--cb-text)' }}>
            {isEditMode ? 'Refine your post' : 'Write something lovely'}
          </h1>
        </div>

        {/* Write / Preview Toggle */}
        <div
          className="inline-flex rounded-2xl border p-1"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          <button
            type="button"
            onClick={() => setPreviewMode(false)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition"
            style={
              !previewMode
                ? { backgroundColor: 'var(--cb-accent)', color: '#ffffff' }
                : { color: 'var(--cb-text-muted)' }
            }
          >
            <PenLine className="h-3.5 w-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition"
            style={
              previewMode
                ? { backgroundColor: 'var(--cb-accent)', color: '#ffffff' }
                : { color: 'var(--cb-text-muted)' }
            }
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      <ErrorMessage message={validationError} />

      {previewMode ? (
        /* Live Article Preview */
        <article
          className="overflow-hidden rounded-3xl border p-6 sm:p-10 shadow-sm space-y-6"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          {coverImage.trim() && !coverError && (
            <img
              src={coverImage.trim()}
              alt={title || 'Cover preview'}
              onError={() => setCoverError(true)}
              className="max-h-80 w-full rounded-2xl object-cover"
            />
          )}

          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent-text)',
            }}
          >
            {category || 'General'}
          </span>

          <h2 className="text-2xl sm:text-4xl font-bold" style={{ color: 'var(--cb-text)' }}>
            {title.trim() || 'Untitled story'}
          </h2>

          <div
            className="whitespace-pre-line text-base leading-8"
            style={{ color: 'var(--cb-text)' }}
          >
            {content.trim() || 'Start writing in the Write tab to preview your post here.'}
          </div>

          {parsedTags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {parsedTags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--cb-surface-soft)',
                    color: 'var(--cb-text-muted)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>
      ) : (
        /* Editor Form */
        <div
          className="rounded-3xl border p-6 sm:p-8 shadow-sm space-y-5"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          {/* Title */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="blog-title"
                className="text-sm font-semibold"
                style={{ color: 'var(--cb-text)' }}
              >
                Title
              </label>
              <span
                className={`text-xs ${
                  title.trim().length > MAX_TITLE_LENGTH ? 'text-rose-600 font-semibold' : ''
                }`}
                style={
                  title.trim().length <= MAX_TITLE_LENGTH
                    ? { color: 'var(--cb-text-muted)' }
                    : undefined
                }
              >
                {title.trim().length} / {MAX_TITLE_LENGTH}
              </span>
            </div>
            <input
              id="blog-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your story an inviting title..."
              className="w-full rounded-2xl border px-4 py-3 text-base font-semibold outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
          </div>

          {/* Category & Tags */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="blog-category"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--cb-text)' }}
              >
                Category
              </label>
              <select
                id="blog-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: 'var(--cb-bg)',
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text)',
                  '--tw-ring-color': 'var(--cb-accent-soft)',
                }}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="blog-tags"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--cb-text)' }}
              >
                Tags <span className="font-normal opacity-75">(comma-separated)</span>
              </label>
              <input
                id="blog-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. react, cozy, notes"
                className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: 'var(--cb-bg)',
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text)',
                  '--tw-ring-color': 'var(--cb-accent-soft)',
                }}
              />
            </div>
          </div>

          {/* Cover Image URL */}
          <div>
            <label
              htmlFor="blog-cover"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--cb-text)' }}
            >
              <ImageIcon className="h-4 w-4" />
              Cover image URL <span className="font-normal opacity-75">(optional)</span>
            </label>
            <input
              id="blog-cover"
              type="url"
              value={coverImage}
              onChange={(e) => {
                setCoverImage(e.target.value);
                setCoverError(false);
              }}
              placeholder="https://example.com/your-cover-image.jpg"
              className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
            {coverImage.trim() && !coverError && (
              <div className="mt-3 overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--cb-border)' }}>
                <img
                  src={coverImage.trim()}
                  alt="Cover preview"
                  onError={() => setCoverError(true)}
                  className="h-40 w-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Content */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="blog-content"
                className="flex items-center gap-1.5 text-sm font-semibold"
                style={{ color: 'var(--cb-text)' }}
              >
                <BookOpen className="h-4 w-4" />
                Content
              </label>
              <span className="text-xs" style={{ color: 'var(--cb-text-muted)' }}>
                {wordCount} words · {content.trim().length} characters
              </span>
            </div>
            <textarea
              id="blog-content"
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thoughts here..."
              className="w-full rounded-2xl border px-4 py-3 text-sm leading-7 outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCancelClick}
          disabled={Boolean(submittingStatus)}
          className="rounded-2xl border px-4 py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
            color: 'var(--cb-text-muted)',
          }}
        >
          Cancel
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={Boolean(submittingStatus)}
            onClick={() => handleAction('draft')}
            className="inline-flex items-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--cb-surface)',
              borderColor: 'var(--cb-border)',
              color: 'var(--cb-text)',
            }}
          >
            {submittingStatus === 'draft' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Draft
          </button>

          <button
            type="button"
            disabled={Boolean(submittingStatus)}
            onClick={() => handleAction('published')}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
            style={{ backgroundColor: 'var(--cb-accent)' }}
          >
            {submittingStatus === 'published' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}
