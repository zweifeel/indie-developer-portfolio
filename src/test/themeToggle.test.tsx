import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { Navbar } from '../components/Navbar';
import { RegistrationModal } from '../components/RegistrationModal';
import { getProjectBySlug } from '../services/projectService';
import {
  THEME_COLORS,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getStoredThemePreference,
  setThemePreference,
  toggleTheme,
} from '../services/themeService';

function mockMatchMedia(prefersDark: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('dark') ? prefersDark : !prefersDark,
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
      removeEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
      addListener: (cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
      removeListener: (cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
      dispatchEvent: () => true,
    })),
  });
}

describe('Theme Service & Modern Web Guidance UI Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.head.innerHTML = '';
    const schemeMeta = document.createElement('meta');
    schemeMeta.name = 'color-scheme';
    schemeMeta.content = 'light dark';
    document.head.appendChild(schemeMeta);

    const themeMeta = document.createElement('meta');
    themeMeta.name = 'theme-color';
    themeMeta.content = THEME_COLORS.dark;
    document.head.appendChild(themeMeta);

    mockMatchMedia(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('defaults to system preference and toggles cleanly without stale localStorage override', () => {
    expect(getStoredThemePreference()).toBe('system');
    const initialEffective = applyThemeToDocument();
    expect(initialEffective).toBe('dark');
    expect(document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
    expect(document.head.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(THEME_COLORS.dark);

    // System is dark -> first toggle switches to explicit light
    const first = toggleTheme();
    expect(first).toEqual({ preference: 'light', effective: 'light' });
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light');
    expect(document.head.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(THEME_COLORS.light);

    // Toggling back matches OS (dark) -> removes override and restores 'light dark'
    const second = toggleTheme();
    expect(second).toEqual({ preference: 'system', effective: 'dark' });
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
    expect(document.head.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(THEME_COLORS.dark);
  });

  it('allows Navbar theme toggle button to flip aria-pressed and sync meta[name="color-scheme"]', () => {
    setThemePreference('system');
    render(
      <LanguageProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </LanguageProvider>
    );

    const desktopToggle = screen.getByTestId('theme-toggle-desktop');
    expect(desktopToggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(desktopToggle);
    expect(desktopToggle).toHaveAttribute('aria-pressed', 'false');
    expect(document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light');

    fireEvent.click(desktopToggle);
    expect(desktopToggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
  });

  it('renders RegistrationModal as a native <dialog> and closes on cancel and close button', () => {
    const project = getProjectBySlug('mobile-kasir')!;
    const onClose = vi.fn();

    const { container } = render(
      <LanguageProvider>
        <RegistrationModal isOpen={true} onClose={onClose} project={project} />
      </LanguageProvider>
    );

    const dialogEl = container.querySelector('dialog');
    expect(dialogEl).not.toBeNull();
    expect(dialogEl?.getAttribute('closedby')).toBe('any');
    expect(dialogEl?.hasAttribute('open')).toBe(true);

    // Native cancel event (triggered by Escape in browsers) invokes onClose
    fireEvent(dialogEl!, new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText('Tutup jendela pendaftaran'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
