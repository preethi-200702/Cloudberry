import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Tag } from 'lucide-react';
import { createExcerpt, formatDate } from '../utils/formatters.js';
import Avatar from './Avatar.jsx';

export default function BlogCard({ blog }) {
  const [imgError, setImgError] = useState(false);
  const author = blog.author || {};
  const hasCover = Boolean(blog.coverImage && !imgError);

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-3xl border shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{
        backgroundColor: 'var(--cb-surface)',
        borderColor: 'var(--cb-border)',
      }}
    >
      {/* Cover Image */}
      <Link to={`/blog/${blog._id}`} className="block relative h-48 w-full overflow-hidden">
        {hasCover ? (
          <img
            src={blog.coverImage}
            alt={blog.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, var(--cb-bg-accent) 0%, var(--cb-accent-soft) 100%)',
              color: 'var(--cb-accent)',
            }}
          >
            <BookOpen className="h-10 w-10 opacity-75" />
          </div>
        )}
        <span
          className="absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--cb-surface) 90%, transparent)',
            color: 'var(--cb-accent-text)',
          }}
        >
          {blog.category || 'General'}
        </span>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <Link to={`/blog/${blog._id}`} className="block">
          <h2
            className="line-clamp-2 text-lg font-bold leading-snug transition group-hover:opacity-80"
            style={{ color: 'var(--cb-text)' }}
          >
            {blog.title}
          </h2>
        </Link>

        <p
          className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed"
          style={{ color: 'var(--cb-text-muted)' }}
        >
          {createExcerpt(blog.content, 135)}
        </p>

        {/* Tags */}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {blog.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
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

        {/* Author & Date Footer */}
        <div
          className="mt-4 flex items-center justify-between gap-2 border-t pt-3.5 text-xs"
          style={{ borderColor: 'var(--cb-border)' }}
        >
          {author._id ? (
            <Link
              to={`/author/${author._id}`}
              className="flex items-center gap-2 min-w-0 hover:underline"
              style={{ color: 'var(--cb-text)' }}
            >
              <Avatar src={author.profileImage} name={author.name} size="sm" />
              <span className="truncate font-medium">{author.name || 'Author'}</span>
            </Link>
          ) : (
            <span className="font-medium" style={{ color: 'var(--cb-text-muted)' }}>
              Cloudberry Author
            </span>
          )}

          <span
            className="inline-flex shrink-0 items-center gap-1"
            style={{ color: 'var(--cb-text-muted)' }}
          >
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(blog.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
