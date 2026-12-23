import { Link } from 'react-router-dom';
import { Cloud, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer
      className="mt-auto border-t"
      style={{
        backgroundColor: 'var(--cb-surface)',
        borderColor: 'var(--cb-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-6 sm:px-6 text-sm">
        <div className="flex items-center gap-2" style={{ color: 'var(--cb-text-muted)' }}>
          <Cloud className="h-4 w-4" style={{ color: 'var(--cb-accent)' }} />
          <span className="font-semibold" style={{ color: 'var(--cb-text)' }}>
            Cloudberry
          </span>
          <span>— A cozy space for thoughtful stories.</span>
        </div>

        <div className="flex items-center gap-5" style={{ color: 'var(--cb-text-muted)' }}>
          <Link to="/" className="hover:underline">
            Explore
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/write" className="hover:underline">
                Write
              </Link>
              <Link to="/dashboard" className="hover:underline">
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">
                Log in
              </Link>
              <Link to="/register" className="hover:underline">
                Register
              </Link>
            </>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 text-xs">
            Made with <Heart className="h-3.5 w-3.5" style={{ color: 'var(--cb-accent)' }} />
          </span>
        </div>
      </div>
    </footer>
  );
}
