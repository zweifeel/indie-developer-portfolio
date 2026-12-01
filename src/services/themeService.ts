export type ThemePreference = 'system' | 'light' | 'dark';
export type EffectiveTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'color-scheme';
export const THEME_CHANGE_EVENT = 'portfolio:theme-change';

export const THEME_COLORS: Record<EffectiveTheme, string> = {
  light: '#F8FAFC',
  dark: '#0B0D11',
};

export function getSystemTheme(): EffectiveTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredThemePreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'system';
  }
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore restricted storage environments.
  }
  return 'system';
}

export function getEffectiveTheme(preference: ThemePreference = getStoredThemePreference()): EffectiveTheme {
  return preference === 'system' ? getSystemTheme() : preference;
}

export function applyThemeToDocument(preference: ThemePreference = getStoredThemePreference()): EffectiveTheme {
  const effective = getEffectiveTheme(preference);

  if (typeof document !== 'undefined') {
    const schemeContent = preference === 'system' ? 'light dark' : preference;
    let colorSchemeMeta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!colorSchemeMeta) {
      colorSchemeMeta = document.createElement('meta');
      colorSchemeMeta.name = 'color-scheme';
      document.head.prepend(colorSchemeMeta);
    }
    colorSchemeMeta.setAttribute('content', schemeContent);

    let themeColorMeta = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta');
      themeColorMeta.name = 'theme-color';
      document.head.append(themeColorMeta);
    }
    themeColorMeta.setAttribute('content', THEME_COLORS[effective]);
  }

  return effective;
}

export function setThemePreference(preference: ThemePreference): {
  preference: ThemePreference;
  effective: EffectiveTheme;
} {
  if (typeof window !== 'undefined') {
    try {
      if (preference === 'system') {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, preference);
      }
    } catch {
      // Ignore restricted storage environments.
    }
  }

  const effective = applyThemeToDocument(preference);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { preference, effective } }));
  }

  return { preference, effective };
}

/**
 * 2-state Light/Dark toggle aligned with Chrome's dark-mode-toggle pattern:
 * stores an explicit override only when differing from the OS preference, and
 * clears storage back to system tracking whenever toggled back to match the OS.
 */
export function toggleTheme(): { preference: ThemePreference; effective: EffectiveTheme } {
  const current = getEffectiveTheme();
  const target: EffectiveTheme = current === 'dark' ? 'light' : 'dark';
  const nextPreference: ThemePreference = target === getSystemTheme() ? 'system' : target;
  return setThemePreference(nextPreference);
}

export function subscribeThemeChanges(
  onChange: (state: { preference: ThemePreference; effective: EffectiveTheme }) => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const notify = () => {
    const preference = getStoredThemePreference();
    const effective = applyThemeToDocument(preference);
    onChange({ preference, effective });
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      notify();
    }
  };

  const mediaQuery =
    typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  window.addEventListener('storage', handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, notify);
  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', notify);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(notify);
    }
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, notify);
    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', notify);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(notify);
      }
    }
  };
}
