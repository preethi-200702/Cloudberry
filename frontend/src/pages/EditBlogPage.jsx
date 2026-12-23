import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { blogApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import BlogEditor from '../components/BlogEditor.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function EditBlogPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unauthorized, setUnauthorized] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchBlog = useCallback(async () => {
    setLoading(true);
    setError('');
    setUnauthorized(false);

    try {
      const data = await blogApi.getById(id);
      const loadedBlog = data?.blog;
      const authorId = loadedBlog?.author?._id || loadedBlog?.author?.id;

      if (!loadedBlog || !user?.id || authorId !== user.id) {
        setUnauthorized(true);
        return;
      }

      setBlog(loadedBlog);
    } catch (err) {
      if (err.status === 403 || err.status === 404 || err.status === 400) {
        setUnauthorized(true);
      } else {
        setError(err.message || 'Unable to load this blog post.');
      }
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    fetchBlog();
  }, [fetchBlog]);

  const handleUpdate = async (payload) => {
    const data = await blogApi.update(id, payload);
    setSuccessMessage(
      payload.status === 'published'
        ? 'Changes published! Redirecting...'
        : 'Draft updated! Redirecting...'
    );
    const target =
      payload.status === 'published' && data?.blog?._id ? `/blog/${data.blog._id}` : '/dashboard';

    setTimeout(() => {
      navigate(target);
    }, 500);
  };

  if (loading) {
    return <LoadingState message="Loading post for editing..." fullScreen />;
  }

  if (unauthorized) {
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
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--cb-text)' }}>
            Cannot edit this post
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
            This post either does not exist or belongs to another author.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            style={{ backgroundColor: 'var(--cb-accent)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <ErrorMessage message={error} onRetry={fetchBlog} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {blog && (
        <BlogEditor
          initialData={blog}
          isEditMode
          onSubmit={handleUpdate}
          onCancel={() => navigate('/dashboard')}
        />
      )}
    </div>
  );
}
