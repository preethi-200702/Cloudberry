import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Cloud,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  PenSquare,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, themes, changeTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
      isActive ? 'shadow-xs' : 'hover:opacity-80'
    }`;

  const navLinkStyle = ({ isActive }) =>
    isActive
      ? { backgroundColor: 'var(--cb-accent-soft)', color: 'var(--cb-accent-text)' }
      : { color: 'var(--cb-text-muted)' };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--cb-surface) 88%, transparent)',
        borderColor: 'var(--cb-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-2xl shadow-xs transition group-hover:scale-105"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent)',
            }}
          >
            <Cloud className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight" style={{ color: 'var(--cb-text)' }}>
            Cloudberry
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to="/" end className={navLinkClass} style={navLinkStyle}>
            <Compass className="h-4 w-4" />
            Explore
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/write" className={navLinkClass} style={navLinkStyle}>
                <PenSquare className="h-4 w-4" />
                Write
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass} style={navLinkStyle}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Quick Theme Switcher */}
          <div
            className="flex items-center gap-1.5 rounded-full border px-2.5 py-1"
            style={{
              backgroundColor: 'var(--cb-surface-soft)',
              borderColor: 'var(--cb-border)',
            }}
            aria-label="Theme selector"
          >
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={`Switch to ${item.label} theme`}
                onClick={() => changeTheme(item.id).catch(() => {})}
                className={`h-4 w-4 rounded-full transition ${
                  theme === item.id ? 'ring-2 ring-offset-1 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: item.swatch,
                  '--tw-ring-color': item.swatch,
                }}
              />
            ))}
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <NavLink to="/profile" className={navLinkClass} style={navLinkStyle}>
                <UserIcon className="h-4 w-4" />
                <span className="max-w-[120px] truncate">{user?.name || 'Profile'}</span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition hover:opacity-85"
                style={{
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text-muted)',
                  backgroundColor: 'var(--cb-surface)',
                }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium transition hover:opacity-80"
                style={{ color: 'var(--cb-text)' }}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:opacity-95"
                style={{ backgroundColor: 'var(--cb-accent)' }}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-xl border p-2"
          style={{
            borderColor: 'var(--cb-border)',
            color: 'var(--cb-text)',
          }}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-3"
          style={{
            backgroundColor: 'var(--cb-surface)',
            borderColor: 'var(--cb-border)',
          }}
        >
          <div className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
              style={navLinkStyle}
            >
              <Compass className="h-4 w-4" />
              Explore
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/write"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                  style={navLinkStyle}
                >
                  <PenSquare className="h-4 w-4" />
                  Write
                </NavLink>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                  style={navLinkStyle}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                  style={navLinkStyle}
                >
                  <UserIcon className="h-4 w-4" />
                  Profile ({user?.name})
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                  style={navLinkStyle}
                >
                  Log in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                  style={navLinkStyle}
                >
                  Register
                </NavLink>
              </>
            )}
          </div>

          <div
            className="flex items-center justify-between border-t pt-3"
            style={{ borderColor: 'var(--cb-border)' }}
          >
            <span className="text-xs font-medium" style={{ color: 'var(--cb-text-muted)' }}>
              Theme
            </span>
            <div className="flex items-center gap-2">
              {themes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={`Switch to ${item.label} theme`}
                  onClick={() => changeTheme(item.id).catch(() => {})}
                  className={`h-5 w-5 rounded-full transition ${
                    theme === item.id ? 'ring-2 ring-offset-1 scale-110' : 'opacity-75'
                  }`}
                  style={{
                    backgroundColor: item.swatch,
                    '--tw-ring-color': item.swatch,
                  }}
                />
              ))}
            </div>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium"
              style={{
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text-muted)',
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          )}
        </div>
      )}
    </header>
  );
}
