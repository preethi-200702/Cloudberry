import { Check, Cloud, Loader2, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export default function ThemeSwitcher({ onError, onSuccess }) {
  const { theme, themes, themeSaving, changeTheme } = useTheme();

  const handleSelect = async (item) => {
    try {
      await changeTheme(item.id);
      if (onSuccess) {
        onSuccess(
          item.backendSupported
            ? `Theme updated to ${item.label} and saved to your account.`
            : `Theme updated to ${item.label} (saved locally in this browser).`
        );
      }
    } catch (err) {
      if (onError) {
        onError(err.message || 'Unable to save theme preference.');
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold" style={{ color: 'var(--cb-text)' }}>
            Color Palette
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--cb-text-muted)' }}>
            Choose a pastel mood for your Cloudberry experience. Synced themes follow your account.
          </p>
        </div>
        {themeSaving && (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--cb-accent-text)' }}
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Saving...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {themes.map((item) => {
          const isSelected = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className="group relative flex flex-col rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-sm"
              style={{
                backgroundColor: item.previewBg,
                borderColor: isSelected ? item.swatch : item.previewBorder,
                boxShadow: isSelected ? `0 0 0 2px ${item.swatch}` : undefined,
              }}
            >
              {/* Mini preview header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-5 w-5 rounded-full border border-white/60 shadow-xs"
                    style={{ backgroundColor: item.swatch }}
                  />
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/10"
                    style={{ backgroundColor: item.previewBg }}
                  />
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: item.previewBorder }}
                  />
                </div>

                {isSelected && (
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: item.swatch }}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span
                  className="text-sm font-semibold"
                  style={{ color: item.id === 'midnight' ? '#f3effc' : '#2f2438' }}
                >
                  {item.label}
                </span>
              </div>

              <span
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium"
                style={{ color: item.id === 'midnight' ? '#b6acd1' : '#6f5f7a' }}
              >
                {item.backendSupported ? (
                  <>
                    <Cloud className="h-3 w-3" />
                    Synced to account
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    Local palette
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
