import { useEffect, useState } from 'react';
import { getInitials } from '../utils/formatters.js';

export default function Avatar({ src, name, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const sizeClasses = {
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
    xl: 'h-16 w-16 text-xl',
    '2xl': 'h-20 w-20 text-2xl',
  };

  const dims = sizeClasses[size] || sizeClasses.md;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        onError={() => setImgError(true)}
        className={`${dims} rounded-full object-cover shrink-0 border ${className}`}
        style={{ borderColor: 'var(--cb-border)' }}
      />
    );
  }

  return (
    <span
      className={`${dims} flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
      style={{
        backgroundColor: 'var(--cb-accent-soft)',
        color: 'var(--cb-accent-text)',
      }}
    >
      {getInitials(name)}
    </span>
  );
}
