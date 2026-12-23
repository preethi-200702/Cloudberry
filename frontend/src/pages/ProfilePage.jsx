import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Loader2, Save, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { userApi } from '../services/api.js';
import { getInitials } from '../utils/formatters.js';
import ThemeSwitcher from '../components/ThemeSwitcher.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

const MAX_NAME_LENGTH = 80;
const MAX_BIO_LENGTH = 300;

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [avatarError, setAvatarError] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setProfileImage(user.profileImage || '');
      setAvatarError(false);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const trimmedName = name.trim();
    const trimmedBio = bio.trim();
    const trimmedImage = profileImage.trim();

    if (!trimmedName) {
      setError('Display name cannot be empty.');
      return;
    }

    if (trimmedName.length > MAX_NAME_LENGTH) {
      setError(`Display name cannot exceed ${MAX_NAME_LENGTH} characters.`);
      return;
    }

    if (trimmedBio.length > MAX_BIO_LENGTH) {
      setError(`Bio cannot exceed ${MAX_BIO_LENGTH} characters.`);
      return;
    }

    setSaving(true);
    try {
      const data = await userApi.updateMyProfile({
        name: trimmedName,
        bio: trimmedBio,
        profileImage: trimmedImage,
      });

      if (data?.user) {
        setUser(data.user);
      }
      setSuccessMessage('Profile details updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update your profile right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <section
        className="rounded-3xl border p-6 sm:p-8 shadow-xs"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {profileImage.trim() && !avatarError ? (
              <img
                src={profileImage.trim()}
                alt={name || 'Profile avatar'}
                onError={() => setAvatarError(true)}
                className="h-16 w-16 rounded-full object-cover border-2 shrink-0"
                style={{ borderColor: 'var(--cb-border)' }}
              />
            ) : (
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold"
                style={{
                  backgroundColor: 'var(--cb-accent-soft)',
                  color: 'var(--cb-accent-text)',
                }}
              >
                {getInitials(name || user?.name)}
              </span>
            )}

            <div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--cb-accent-soft)',
                  color: 'var(--cb-accent-text)',
                }}
              >
                <Sparkles className="h-3 w-3" />
                Account Settings
              </span>
              <h1 className="mt-1 text-2xl font-bold" style={{ color: 'var(--cb-text)' }}>
                Profile &amp; Theme Preferences
              </h1>
            </div>
          </div>

          {user?.id && (
            <Link
              to={`/author/${user.id}`}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-2xl border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: 'var(--cb-surface-soft)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text)',
              }}
            >
              View Public Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </section>

      <ErrorMessage message={error} />

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border p-6 sm:p-8 shadow-xs space-y-5"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <h2 className="text-lg font-bold" style={{ color: 'var(--cb-text)' }}>
          Personal Details
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-sm font-semibold"
              style={{ color: 'var(--cb-text)' }}
            >
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_NAME_LENGTH + 10}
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
              htmlFor="profile-email"
              className="mb-1.5 block text-sm font-semibold"
              style={{ color: 'var(--cb-text)' }}
            >
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              readOnly
              className="w-full cursor-not-allowed rounded-2xl border px-4 py-2.5 text-sm opacity-70"
              style={{
                backgroundColor: 'var(--cb-surface-soft)',
                borderColor: 'var(--cb-border)',
                color: 'var(--cb-text-muted)',
              }}
            />
            <p className="mt-1 text-[11px]" style={{ color: 'var(--cb-text-muted)' }}>
              Your account email is private and cannot be changed here.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-image"
            className="mb-1.5 block text-sm font-semibold"
            style={{ color: 'var(--cb-text)' }}
          >
            Profile image URL <span className="font-normal opacity-75">(optional)</span>
          </label>
          <input
            id="profile-image"
            type="url"
            value={profileImage}
            onChange={(e) => {
              setProfileImage(e.target.value);
              setAvatarError(false);
            }}
            placeholder="https://example.com/avatar.jpg"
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
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="profile-bio"
              className="text-sm font-semibold"
              style={{ color: 'var(--cb-text)' }}
            >
              Bio
            </label>
            <span
              className={`text-xs ${
                bio.trim().length > MAX_BIO_LENGTH ? 'text-rose-600 font-semibold' : ''
              }`}
              style={
                bio.trim().length <= MAX_BIO_LENGTH
                  ? { color: 'var(--cb-text-muted)' }
                  : undefined
              }
            >
              {bio.trim().length} / {MAX_BIO_LENGTH}
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell the Cloudberry community a little about yourself..."
            className="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2"
            style={{
              backgroundColor: 'var(--cb-bg)',
              borderColor: 'var(--cb-border)',
              color: 'var(--cb-text)',
              '--tw-ring-color': 'var(--cb-accent-soft)',
            }}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: 'var(--cb-accent)' }}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </div>
      </form>

      {/* Theme Selector Card */}
      <section
        className="rounded-3xl border p-6 sm:p-8 shadow-xs"
        style={{
          backgroundColor: 'var(--cb-surface)',
          borderColor: 'var(--cb-border)',
        }}
      >
        <ThemeSwitcher
          onSuccess={(msg) => {
            setError('');
            setSuccessMessage(msg);
          }}
          onError={(msg) => {
            setSuccessMessage('');
            setError(msg);
          }}
        />
      </section>
    </div>
  );
}
