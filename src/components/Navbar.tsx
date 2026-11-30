import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Radio, Volume2, VolumeX } from 'lucide-react';
import { calculateProjectStatistics } from '../services/projectService';
import { useSiteSettings } from '../services/cmsSettingsService';
import { useLanguage } from '../context/LanguageContext';
import { isStudioSfxMuted, toggleStudioSfxMuted } from '../services/studioAudioService';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => isStudioSfxMuted());
  const location = useLocation();
  const stats = calculateProjectStatistics();
  const { settings } = useSiteSettings();
  const { lang, toggleLang, locale } = useLanguage();

  const handleToggleSfx = () => {
    setSfxMuted(toggleStudioSfxMuted());
  };

  const navLinks = settings.navigation && settings.navigation.length > 0
    ? settings.navigation.map((item) => {
        if (lang === 'en') {
          if (item.path === '/') return { ...item, label: locale.nav.home };
          if (item.path === '/projects') return { ...item, label: locale.nav.projects };
          if (item.path === '/about') return { ...item, label: locale.nav.about };
        }
        return { path: item.path, label: item.label, isExternal: item.isExternal };
      })
    : [
        { path: '/', label: locale.nav.home },
        { path: '/projects', label: locale.nav.projects },
        { path: '/about', label: locale.nav.about },
      ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#272B35] bg-[#0F1115]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Brand: SleepyKoala Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 text-[#F2F0EB] hover:opacity-90 transition-opacity focus:outline-hidden focus:ring-2 focus:ring-[#D97757] rounded-lg p-1 min-h-[44px]"
          aria-label="SleepyKoala Studio"
        >
          <img
            src="/assets/branding/sleepykoala-logo.png"
            alt="SleepyKoala Logo"
            className="h-10 sm:h-11 w-auto object-contain"
            loading="eager"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Navigasi Utama">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                isActive(link.path)
                  ? 'bg-[#1C2029] text-[#F2F0EB] border border-[#D97757]/50 shadow-xs'
                  : 'text-[#9E9B95] hover:text-[#F2F0EB] hover:bg-[#181B21]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Badge, Audio SFX Toggle, Language Toggle & Closed Testing status */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            aria-pressed={!sfxMuted}
            title={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            className="inline-flex items-center justify-center rounded-lg border border-[#272B35] bg-[#181B21] p-1.5 text-[#D6D3CD] hover:border-[#D97757]/60 transition-colors cursor-pointer"
          >
            {sfxMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#78756F]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#D97757]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Ganti bahasa (ID / EN)"
            className="inline-flex items-center rounded-lg border border-[#272B35] bg-[#181B21] px-2.5 py-1 text-xs font-mono font-semibold text-[#F2F0EB] hover:border-[#D97757]/60 transition-colors cursor-pointer"
          >
            <span className={lang === 'id' ? 'text-[#D97757]' : 'text-[#78756F]'}>ID</span>
            <span className="mx-1 text-[#444B5E]">/</span>
            <span className={lang === 'en' ? 'text-[#D97757]' : 'text-[#78756F]'}>EN</span>
          </button>
          {stats.activeRecruitmentCount > 0 ? (
            <Link
              to="/projects?status=CLOSED_TESTING"
              className="inline-flex items-center gap-2 rounded-lg border border-[#6B9E78]/40 bg-[#6B9E78]/10 px-3 py-1 text-xs font-semibold text-[#D6D3CD] hover:bg-[#6B9E78]/20 transition-all"
            >
              <Radio className="h-3 w-3 text-[#6B9E78]" />
              <span>{stats.activeRecruitmentCount} {locale.nav.needTesters}</span>
            </Link>
          ) : (
            <span className="text-xs font-mono text-[#78756F]">Google Play Ready</span>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={sfxMuted ? locale.nav.sfxEnable : locale.nav.sfxDisable}
            aria-pressed={!sfxMuted}
            className="inline-flex items-center justify-center rounded-lg border border-[#272B35] bg-[#181B21] p-1.5 text-[#D6D3CD]"
          >
            {sfxMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#78756F]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#D97757]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Ganti bahasa (ID / EN)"
            className="inline-flex items-center rounded-lg border border-[#272B35] bg-[#181B21] px-2 py-1 text-xs font-mono font-semibold text-[#F2F0EB]"
          >
            <span className={lang === 'id' ? 'text-[#D97757]' : 'text-[#78756F]'}>ID</span>
            <span className="mx-1 text-[#444B5E]">/</span>
            <span className={lang === 'en' ? 'text-[#D97757]' : 'text-[#78756F]'}>EN</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg text-[#A8A29E] hover:text-[#F2F0EB] hover:bg-[#181B21] focus:outline-hidden focus:ring-2 focus:ring-[#D97757]"
            aria-expanded={mobileMenuOpen}
            aria-label={locale.nav.openMenu}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#272B35] bg-[#0F1115] px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                isActive(link.path)
                  ? 'bg-[#1C2029] text-[#F2F0EB] border border-[#D97757]/50'
                  : 'text-[#9E9B95] hover:text-[#F2F0EB] hover:bg-[#181B21]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {stats.activeRecruitmentCount > 0 && (
            <Link
              to="/projects?status=CLOSED_TESTING"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between mt-3 px-3 py-2 rounded-lg bg-[#181B21] border border-[#272B35] text-sm font-medium text-[#E5E2DC]"
            >
              <span className="flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-[#6B9E78]" />
                {locale.nav.closedTestingMobile}
              </span>
              <span className="rounded-full bg-[#1C2029] px-2 py-0.5 text-xs text-[#9E9B95]">
                {stats.activeRecruitmentCount} {locale.nav.activeSuffix}
              </span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
