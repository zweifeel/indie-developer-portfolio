import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Radio, Volume2, VolumeX, Sun, Moon } from 'lucide-react';
import { calculateProjectStatistics } from '../services/projectService';
import { useSiteSettings } from '../services/cmsSettingsService';
import { useLanguage } from '../context/LanguageContext';
import { isStudioSfxMuted, toggleStudioSfxMuted } from '../services/studioAudioService';
import {
  getEffectiveTheme,
  subscribeThemeChanges,
  toggleTheme,
  type EffectiveTheme,
} from '../services/themeService';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => isStudioSfxMuted());
  const [effectiveTheme, setEffectiveTheme] = useState<EffectiveTheme>(() => getEffectiveTheme());
  const location = useLocation();
  const stats = calculateProjectStatistics();
  const { settings } = useSiteSettings();
  const { lang, toggleLang, locale } = useLanguage();

  useEffect(() => {
    return subscribeThemeChanges(({ effective }) => {
      setEffectiveTheme(effective);
    });
  }, []);

  const handleToggleSfx = () => {
    setSfxMuted(toggleStudioSfxMuted());
  };

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setEffectiveTheme(next.effective);
  };

  const themeAriaLabel =
    effectiveTheme === 'dark' ? locale.nav.themeToLight : locale.nav.themeToDark;

  const navLinks = (() => {
    if (settings.navigation && settings.navigation.length > 0) {
      const mapped = settings.navigation.map((item) => {
        if (item.path === '/workflow') {
          return { ...item, label: locale.nav.workflow };
        }
        if (lang === 'en') {
          if (item.path === '/') return { ...item, label: locale.nav.home };
          if (item.path === '/projects') return { ...item, label: locale.nav.projects };
          if (item.path === '/about') return { ...item, label: locale.nav.about };
        }
        return { path: item.path, label: item.label, isExternal: item.isExternal };
      });
      if (!mapped.some((item) => item.path === '/workflow')) {
        const aboutIndex = mapped.findIndex((item) => item.path === '/about');
        const workflowLink = { path: '/workflow', label: locale.nav.workflow, isExternal: false };
        if (aboutIndex >= 0) {
          mapped.splice(aboutIndex, 0, workflowLink);
        } else {
          mapped.push(workflowLink);
        }
      }
      return mapped;
    }
    return [
      { path: '/', label: locale.nav.home },
      { path: '/projects', label: locale.nav.projects },
      { path: '/workflow', label: locale.nav.workflow },
      { path: '/about', label: locale.nav.about },
    ];
  })();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-navbar)]/95 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Brand: SleepyKoala Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 text-[var(--text-heading-primary)] hover:opacity-90 transition-opacity focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] rounded-lg p-1 min-h-[44px]"
          aria-label="SleepyKoala Studio"
        >
          <img
            src="/assets/branding/sleepykoala-logo.png"
            alt="SleepyKoala Logo"
            className="h-10 sm:h-11 w-auto object-contain rounded-lg"
            loading="eager"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi Utama">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                isActive(link.path)
                  ? 'bg-[var(--bg-surface)] text-[var(--text-heading-primary)] border border-[var(--accent-border)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Controls: Theme Toggle, SFX Toggle, Language Toggle & Closed Testing status */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={themeAriaLabel}
            aria-pressed={effectiveTheme === 'dark'}
            title={themeAriaLabel}
            data-testid="theme-toggle-desktop"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-body)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            {effectiveTheme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--text-heading-primary)]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--text-heading-primary)]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            aria-pressed={!sfxMuted}
            title={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-body)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            {sfxMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[var(--text-metadata)]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Ganti bahasa (ID / EN)"
            className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-mono font-semibold text-[var(--text-heading-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <span className={lang === 'id' ? 'text-[var(--accent-text)]' : 'text-[var(--text-metadata)]'}>ID</span>
            <span className="mx-1 text-[var(--border-default)]">/</span>
            <span className={lang === 'en' ? 'text-[var(--accent-text)]' : 'text-[var(--text-metadata)]'}>EN</span>
          </button>
          {stats.activeRecruitmentCount > 0 ? (
            <Link
              to="/projects?status=CLOSED_TESTING"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-text)] hover:opacity-90 transition-all"
            >
              <Radio className="h-3 w-3 text-[var(--accent-text)]" />
              <span>{stats.activeRecruitmentCount} {locale.nav.needTesters}</span>
            </Link>
          ) : (
            <span className="text-xs font-mono text-[var(--text-metadata)]">Google Play Ready</span>
          )}
        </div>

        {/* Mobile menu controls */}
        <div className="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={themeAriaLabel}
            aria-pressed={effectiveTheme === 'dark'}
            data-testid="theme-toggle-mobile"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-body)] cursor-pointer"
          >
            {effectiveTheme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--text-heading-primary)]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--text-heading-primary)]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            aria-pressed={!sfxMuted}
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 text-[var(--text-body)] cursor-pointer"
          >
            {sfxMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[var(--text-metadata)]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Ganti bahasa (ID / EN)"
            className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs font-mono font-semibold text-[var(--text-heading-primary)] cursor-pointer"
          >
            <span className={lang === 'id' ? 'text-[var(--accent-text)]' : 'text-[var(--text-metadata)]'}>ID</span>
            <span className="mx-1 text-[var(--border-default)]">/</span>
            <span className={lang === 'en' ? 'text-[var(--accent-text)]' : 'text-[var(--text-metadata)]'}>EN</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)]"
            aria-expanded={mobileMenuOpen}
            aria-label={locale.nav.openMenu}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-navbar)] px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 min-h-[44px] rounded-lg text-base font-medium ${
                isActive(link.path)
                  ? 'bg-[var(--bg-surface)] text-[var(--text-heading-primary)] border border-[var(--accent-border)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {stats.activeRecruitmentCount > 0 && (
            <Link
              to="/projects?status=CLOSED_TESTING"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between mt-3 px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-heading-secondary)]"
            >
              <span className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                {locale.nav.closedTestingMobile}
              </span>
              <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                {stats.activeRecruitmentCount} {locale.nav.activeSuffix}
              </span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
