import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function RegisterPage() {
  const { register, authLoading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (isAuthenticated && !successMessage) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo, successMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');
    clearError();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setValidationError('Please fill in all fields.');
      return;
    }

    if (trimmedName.length > 80) {
      setValidationError('Name cannot exceed 80 characters.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    try {
      await register({ name: trimmedName, email: trimmedEmail, password });
      setSuccessMessage('Account created! Taking you to your dashboard...');
      setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 450);
    } catch {
      // Error is handled and stored in AuthContext
    }
  };

  const displayError = validationError || error;

  return (
    <div className="mx-auto max-w-md py-6 sm:py-10">
      <div
        className="rounded-3xl border p-6 sm:p-8 shadow-sm"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div className="mb-6 text-center">
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--cb-accent-soft)',
              color: 'var(--cb-accent)',
            }}
          >
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--cb-text)' }}>
            Join Cloudberry
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cb-text-muted)' }}>
            Create your free account to publish stories, save drafts, and comment.
          </p>
        </div>

        <ErrorMessage message={displayError} className="mb-4" />

        {successMessage && (
          <div
            role="status"
            className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: 'var(--cb-text)' }}
            >
              Display name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: 'var(--cb-text)' }}
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: 'var(--cb-text)' }}
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-2xl border px-4 py-2.5 pr-11 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: 'var(--cb-bg)',
                  borderColor: 'var(--cb-border)',
                  color: 'var(--cb-text)',
                  '--tw-ring-color': 'var(--cb-accent-soft)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 transition hover:opacity-75"
                style={{ color: 'var(--cb-text-muted)' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block text-sm font-medium"
              style={{ color: 'var(--cb-text)' }}
            >
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--cb-bg)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
                '--tw-ring-color': 'var(--cb-accent-soft)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: 'var(--cb-accent)' }}
          >
            {authLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create account
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: 'var(--cb-text-muted)' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold hover:underline"
            style={{ color: 'var(--cb-accent-text)' }}
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
