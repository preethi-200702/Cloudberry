import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { blogApi } from '../services/api.js';
import BlogEditor from '../components/BlogEditor.jsx';

export default function WriteBlogPage() {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');

  const handleCreate = async (payload) => {
    const data = await blogApi.create(payload);
    setSuccessMessage(
      payload.status === 'published'
        ? 'Your post has been published! Redirecting...'
        : 'Draft saved! Redirecting...'
    );
    const target =
      payload.status === 'published' && data?.blog?._id
        ? `/blog/${data.blog._id}`
        : '/dashboard';

    setTimeout(() => {
      navigate(target);
    }, 500);
  };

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

      <BlogEditor onSubmit={handleCreate} onCancel={() => navigate('/dashboard')} />
    </div>
  );
}
