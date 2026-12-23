import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { userApi } from '../services/api.js';

const THEME_STORAGE_KEY = 'cloudberry_theme';
const USER_PALETTE_PREFIX = 'cloudberry_palette_user_';

export const THEME_OPTIONS = [
  {
    id: 'pink',
    label: 'Pink Blossom',
    swatch: '#e15b8c',
    previewBg: '#ffeef4',
    previewBorder: '#f8d7e3',
    backendSupported: true,
  },
  {
    id: 'sky',
    label: 'Sky Dream',
    swatch: '#3b8fd9',
    previewBg: '#e8f4ff',
    previewBorder: '#cde4fb',
    backendSupported: true,
  },
  {
    id: 'lavender',
    label: 'Lavender Haze',
    swatch: '#845ec2',
    previewBg: '#f1ebff',
    previewBorder: '#e1d5fa',
    backendSupported: true,
  },
  {
    id: 'mint',
    label: 'Mint Garden',
    swatch: '#2f9e75',
    previewBg: '#e6f8ef',
    previewBorder: '#c7ecd9',
    backendSupported: true,
  },
  {
    id: 'peach',
    label: 'Peach Sorbet',
    swatch: '#e06d44',
    previewBg: '#ffefe5',
    previewBorder: '#fcd9c4',
    backendSupported: false,
  },
  {
    id: 'buttercream',
    label: 'Buttercream',
    swatch: '#c88719',
    previewBg: '#fef5da',
    previewBorder: '#f3e0ab',
    backendSupported: false,
  },
  {
    id: 'strawberry',
    label: 'Strawberry Milk',
    swatch: '#d9466a',
    previewBg: '#ffe6ec',
    previewBorder: '#f7cad6',
    backendSupported: false,
  },
  {
    id: 'midnight',
    label: 'Midnight Dream',
    swatch: '#a78bfa',
    previewBg: '#221c38',
    previewBorder: '#3a3258',
    backendSupported: false,
  },
];

const VALID_THEME_IDS = new Set(THEME_OPTIONS.map((t) => t.id));
const BACKEND_THEME_IDS = new Set(
  THEME_OPTIONS.filter((t) => t.backendSupported).map((t) => t.id)
);

const ThemeContext = createContext(null);

function normalizeTheme(value) {
  return VALID_THEME_IDS.has(value) ? value : 'pink';
}

export function ThemeProvider({ children }) {
  const { user, isAuthenticated, setUser } = useAuth();
  const [theme, setThemeState] = useState(() =>
    normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY))
  );
  const [themeSaving, setThemeSaving] = useState(false);

  // Restore user's local palette override (if any) or backend theme on login;
  // restore guest preference on logout.
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      const localUserOverride = localStorage.getItem(`${USER_PALETTE_PREFIX}${user.id}`);
      if (localUserOverride && VALID_THEME_IDS.has(localUserOverride)) {
        setThemeState(localUserOverride);
        localStorage.setItem(THEME_STORAGE_KEY, localUserOverride);
        return;
      }

      const backendTheme = normalizeTheme(user.theme);
      setThemeState(backendTheme);
      localStorage.setItem(THEME_STORAGE_KEY, backendTheme);
    } else if (!isAuthenticated) {
      const guestTheme = normalizeTheme(localStorage.getItem(THEME_STORAGE_KEY));
      setThemeState(guestTheme);
    }
  }, [isAuthenticated, user?.id, user?.theme]);

  // Apply active theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const changeTheme = useCallback(
    async (nextTheme) => {
      const resolved = normalizeTheme(nextTheme);
      const previousTheme = theme;

      setThemeState(resolved);
      localStorage.setItem(THEME_STORAGE_KEY, resolved);

      if (!isAuthenticated) {
        return;
      }

      const userKey = user?.id ? `${USER_PALETTE_PREFIX}${user.id}` : null;

      if (BACKEND_THEME_IDS.has(resolved)) {
        if (userKey) localStorage.removeItem(userKey);
        setThemeSaving(true);
        try {
          const data = await userApi.updateMyProfile({ theme: resolved });
          if (data?.user) {
            setUser(data.user);
          }
        } catch (error) {
          setThemeState(previousTheme);
          localStorage.setItem(THEME_STORAGE_KEY, previousTheme);
          throw error;
        } finally {
          setThemeSaving(false);
        }
      } else if (userKey) {
        // Frontend-only palette: persist locally without sending unsupported enum to backend
        localStorage.setItem(userKey, resolved);
      }
    },
    [isAuthenticated, setUser, theme, user?.id]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themes: THEME_OPTIONS,
        themeSaving,
        changeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return context;
}
