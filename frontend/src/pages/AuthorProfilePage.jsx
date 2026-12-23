import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Palette } from 'lucide-react';
import { userApi } from '../services/api.js';
import { THEME_OPTIONS } from '../context/ThemeContext.jsx';
import { formatDate } from '../utils/formatters.js';
import Avatar from '../components/Avatar.jsx';
import BlogCard from '../components/BlogCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function AuthorProfilePage() {
  const { id } = useParams();

  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userApi.getPublicProfile(id);
      setAuthor(data.user);
      setBlogs(data.blogs || []);
    } catch (err) {
      setError(err.message || 'Unable to load author profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  if (loading) {
    return <LoadingState message="Loading author profile..." fullScreen />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: 'var(--cb-text-muted)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
        <ErrorMessage message={error} onRetry={fetchProfile} />
      </div>
    );
  }

  if (!author) return null;

  const themeMeta = THEME_OPTIONS.find((t) => t.id === author.theme) || THEME_OPTIONS[0];

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium transition hover:opacity-80"
        style={{ color: 'var(--cb-text-muted)' }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      {/* Author Header Card */}
      <section
        className="rounded-3xl border p-6 sm:p-8 shadow-sm"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <Avatar src={author.profileImage} name={author.name} size="2xl" className="border-2" />

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--cb-text)' }}>
              {author.name}
            </h1>

            {author.bio ? (
              <p className="max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--cb-text-muted)' }}>
                {author.bio}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--cb-text-muted)' }}>
                Cloudberry community writer
              </p>
            )}

            <div
              className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium"
              style={{ color: 'var(--cb-text-muted)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Joined {formatDate(author.createdAt)}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5" />
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: themeMeta.swatch }}
                />
                {themeMeta.label}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {blogs.length} {blogs.length === 1 ? 'published post' : 'published posts'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Author's Published Blogs */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold" style={{ color: 'var(--cb-text)' }}>
          Published Stories by {author.name}
        </h2>

        {blogs.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No published stories yet"
            description={`${author.name} hasn't published any stories yet.`}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
