import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Gamepad2,
  Layers,
  Radio,
  CheckCircle2,
  Terminal,
  Zap,
  Clock,
  Briefcase,
  AlertTriangle,
} from 'lucide-react';
import {
  calculateProjectStatistics,
  useProjects,
} from '../services/projectService';
import { getLocalizedDeveloperProfile } from '../data/developer';
import { ProjectCard } from '../components/ProjectCard';
import { RegistrationModal } from '../components/RegistrationModal';
import { SakugaButton } from '../components/SakugaButton';
import { InteractiveStudioBackground } from '../components/InteractiveStudioBackground';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedShowcaseCatalog } from '../data/showcaseCatalog';
import { getLocalizedWorkspaceCatalog, buildFullCampusProjects } from '../data/workspaceCatalog';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../services/cmsSettingsService';
import type { Project } from '../types/project';
import { VirtualOfficeHub } from '../components/virtual-office/VirtualOfficeHub';
import { provisionVirtualHQ } from '../data/virtualOfficePresets';

export const HomePage: React.FC = () => {
  const { lang, locale } = useLanguage();
  const profile = getLocalizedDeveloperProfile(lang);
  const { releasedGames, screenshots, youtubeChannels } = getLocalizedShowcaseCatalog(lang);
  const workspaceProjects = useMemo(() => getLocalizedWorkspaceCatalog(lang), [lang]);

  usePageMeta({
    title: locale.meta.homeTitle,
    description: locale.meta.homeDesc,
    canonicalPath: '/',
  });

  const { projects: allProjects, isUnavailable, refresh } = useProjects();
  const { settings } = useSiteSettings();
  const readyProjects = allProjects.filter((p) => p.status === 'READY_FOR_RELEASE');
  const closedTestingProjects = allProjects.filter((p) => p.status === 'CLOSED_TESTING');
  const inDevProjects = allProjects.filter((p) => p.status === 'WORK_IN_PROGRESS');
  const stats = calculateProjectStatistics(allProjects);

  const [selectedTestingProject, setSelectedTestingProject] = useState<Project | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<Record<string, number>>({});

  const mobileKasir = closedTestingProjects.find((p) => p.registrationOpen) || closedTestingProjects[0];
  const dompetNalar = readyProjects[0];
  const worklume = allProjects.find((p) => p.slug === 'worklume');

  const campusProjects = useMemo(() => buildFullCampusProjects(allProjects, lang), [allProjects, lang]);
  const hqConfig = useMemo(() => provisionVirtualHQ(campusProjects), [campusProjects]);

  const unifiedStats = useMemo(() => {
    const workspaceReadyOrLive = workspaceProjects.filter((w) => {
      const upper = w.statusLabel.toUpperCase();
      return (
        upper.includes('RILIS') ||
        upper.includes('RELEASE') ||
        upper.includes('ENTERPRISE READY') ||
        upper.includes('PRODUK SIAP') ||
        upper.includes('PRODUCT READY')
      );
    }).length;
    const totalReadyAndLive =
      stats.readyForReleaseProjects + stats.releasedProjects + workspaceReadyOrLive;
    const totalPortfolioCount = stats.totalProjects + workspaceProjects.length;
    const totalActiveAndWip = Math.max(
      0,
      totalPortfolioCount - totalReadyAndLive - stats.activeRecruitmentCount
    );
    const totalGamesAll =
      stats.totalGames + workspaceProjects.filter((w) => w.domain === 'GAME').length;
    const totalAppsAll =
      stats.totalApplications +
      workspaceProjects.filter(
        (w) => w.domain === 'APPLICATION' || w.domain === 'DESKTOP_WEB' || w.domain === 'AI_TOOLING'
      ).length;
    const totalMediaAll = workspaceProjects.filter(
      (w) => w.domain === 'MEDIA_YT' || w.domain === 'DIGITAL_PRODUCT'
    ).length;

    return {
      totalReadyAndLive,
      totalActiveAndWip,
      totalGamesAll,
      totalAppsAll,
      totalMediaAll,
      totalPortfolioCount,
    };
  }, [stats, workspaceProjects]);

  return (
    <div className="relative space-y-16 sm:space-y-24 pb-16 overflow-x-hidden">
      <InteractiveStudioBackground />

      {/* HERO SECTION — Clean Monochrome Neutral + Single Cobalt Accent */}
      <section className="relative pt-12 sm:pt-20 pb-6 overflow-x-clip">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-mono text-[var(--text-secondary)] mb-6">
              <Terminal className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>{lang === 'en' ? locale.hero.badge : (settings.homepage?.badgeText || locale.hero.badge)}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--text-heading-primary)] leading-[1.15] mb-6">
              {lang === 'en' ? (
                <>
                  {locale.hero.titleLine1}{' '}
                  <span className="text-[var(--accent-text)]">{locale.hero.titleHighlight}</span>
                </>
              ) : settings.homepage?.headline ? (
                settings.homepage.headline
              ) : (
                <>
                  {locale.hero.titleLine1}{' '}
                  <span className="text-[var(--accent-text)]">{locale.hero.titleHighlight}</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-body)] leading-relaxed mb-8 max-w-2xl">
              {lang === 'en' ? locale.hero.subtitle : (settings.homepage?.subheadline || locale.hero.subtitle)}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <SakugaButton to={settings.homepage?.primaryCtaLink || '/projects'} variant="primary">
                <span>{lang === 'en' ? locale.hero.ctaProjects : (settings.homepage?.primaryCtaText || locale.hero.ctaProjects)}</span>
                <ArrowRight className="w-4 h-4" />
              </SakugaButton>

              <SakugaButton to="/about" variant="secondary">
                <Briefcase className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{lang === 'en' ? 'Profile & CV' : 'Profil & CV Pengembang'}</span>
              </SakugaButton>

              {mobileKasir && (
                <button
                  type="button"
                  onClick={() => setSelectedTestingProject(mobileKasir)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] text-[var(--text-heading-primary)] border border-[var(--border-default)] hover:border-[var(--accent)] font-semibold text-sm transition-all cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{lang === 'en' ? `Join ${mobileKasir.name} Tester` : `Daftar Tester ${mobileKasir.name}`}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC STATISTICS — Clean Monochrome Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Statistik Proyek">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
          {/* Total Projects */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center justify-between mb-3 text-[var(--text-secondary)]">
              <span className="text-xs font-mono uppercase tracking-wider">{locale.stats.totalProjects}</span>
              <Layers className="w-4 h-4 text-[var(--text-metadata)]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
              {stats.totalProjects + workspaceProjects.length}
            </div>
            <div className="mt-1 text-xs text-[var(--text-metadata)]">
              {lang === 'en'
                ? `${stats.totalProjects} Core + ${workspaceProjects.length} Workspace`
                : `${stats.totalProjects} Inti + ${workspaceProjects.length} Workspace`}
            </div>
          </div>

          {/* Ready For Release */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center justify-between mb-3 text-[var(--text-secondary)]">
              <span className="text-xs font-mono uppercase tracking-wider">
                {lang === 'en' ? 'Released & Ready' : 'Rilis & Siap Rilis'}
              </span>
              <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
              {unifiedStats.totalReadyAndLive}
            </div>
            <div className="mt-1 text-xs text-[var(--text-metadata)]">
              {lang === 'en' ? 'Play Store, Roblox & Ready Products' : 'Play Store, Roblox & Produk Siap'}
            </div>
          </div>

          {/* Closed Testing Active */}
          <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center justify-between mb-3 text-[var(--text-secondary)]">
              <span className="text-xs font-mono uppercase tracking-wider">{locale.stats.activeRecruitment}</span>
              <Radio className="w-4 h-4 text-[var(--accent-text)]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[var(--accent-text)] tracking-tight">
              {stats.activeRecruitmentCount}
            </div>
            <div className="mt-1 text-xs text-[var(--text-metadata)]">
              {lang === 'en' ? 'Mobile Kasir (14 Days)' : 'Mobile Kasir (14 Hari)'}
            </div>
          </div>

          {/* In Development */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center justify-between mb-3 text-[var(--text-secondary)]">
              <span className="text-xs font-mono uppercase tracking-wider">{locale.stats.inDevelopment}</span>
              <Clock className="w-4 h-4 text-[var(--text-metadata)]" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
              {unifiedStats.totalActiveAndWip}
            </div>
            <div className="mt-1 text-xs text-[var(--text-metadata)]">
              {lang === 'en' ? 'Games, Apps, YouTube & AI Studio' : 'Game, App, YouTube & AI Studio'}
            </div>
          </div>

          {/* Category Ratio */}
          <div className="col-span-2 lg:col-span-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center justify-between mb-3 text-[var(--text-secondary)]">
              <span className="text-xs font-mono uppercase tracking-wider">
                {lang === 'en' ? 'Category' : 'Kategori'}
              </span>
              <Gamepad2 className="w-4 h-4 text-[var(--text-metadata)]" />
            </div>
            <div className="text-lg sm:text-xl font-bold text-[var(--text-heading-primary)] tracking-tight leading-snug">
              {unifiedStats.totalGamesAll} Game · {unifiedStats.totalAppsAll} App · {unifiedStats.totalMediaAll} Media
            </div>
            <div className="mt-1 text-xs text-[var(--text-metadata)]">
              {lang === 'en'
                ? `Distribution across ${unifiedStats.totalPortfolioCount} projects`
                : `Distribusi ${unifiedStats.totalPortfolioCount} proyek portofolio`}
            </div>
          </div>
        </div>
      </section>

      {/* VIRTUAL DEVELOPMENT OFFICE — UNIFIED 3D WEBGL CAMPUS */}
      <VirtualOfficeHub projects={campusProjects} hqConfig={hqConfig} />

      {/* Backend Unavailable Banner */}
      {isUnavailable && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] text-[var(--text-body)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
              <div className="text-sm">
                <strong className="font-semibold block text-[var(--text-heading-primary)]">
                  {lang === 'en' ? 'Project Catalog Temporarily Unavailable' : 'Layanan Katalog Proyek Sementara Tidak Tersedia'}
                </strong>
                <span>
                  {lang === 'en'
                    ? 'CMS backend connection encountered an issue. Project info may not be up to date.'
                    : 'Koneksi ke backend CMS mengalami kendala. Informasi proyek mungkin belum terbarui.'}
                </span>
              </div>
            </div>
            <button
              onClick={() => refresh()}
              className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-heading-primary)] border border-[var(--border-default)] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
            >
              {lang === 'en' ? 'Try Again' : 'Coba Lagi'}
            </button>
          </div>
        </section>
      )}

      {/* SECTION 1: DOMPETNALAR SPOTLIGHT (READY_FOR_RELEASE) */}
      {dompetNalar && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-xs font-mono text-[var(--status-ready-text)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--status-ready-dot)]" />
                  <span>{lang === 'en' ? 'Closed Testing Completed' : 'Tahap Closed Testing Selesai'}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {dompetNalar.name} — {lang === 'en' ? 'Google Play Ready' : 'Siap Rilis Google Play'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {dompetNalar.shortDescription}{' '}
                  {lang === 'en'
                    ? 'All 14-day closed testing criteria have been fulfilled and the release is queued for Google Play Store.'
                    : 'Seluruh kriteria pengujian tertutup 14 hari telah dipenuhi dan saat ini dalam antrean peluncuran publik Google Play Store.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)] shrink-0" />
                    <span>{lang === 'en' ? 'Google Play closed testing completed' : 'Closed testing Google Play tuntas'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)] shrink-0" />
                    <span>{lang === 'en' ? 'Public launch preparation' : 'Persiapan peluncuran publik'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                {dompetNalar.playStoreUrl && (
                  <a
                    href={dompetNalar.playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors"
                  >
                    <span>{locale.projectDetail.playStoreAction}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
                <Link
                  to={`/projects/${dompetNalar.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-heading-primary)] font-semibold text-sm transition-colors"
                >
                  <span>{lang === 'en' ? `${dompetNalar.name} Details` : `Detail ${dompetNalar.name}`}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: MOBILE KASIR SPOTLIGHT (CLOSED_TESTING ACTIVE) */}
      {mobileKasir && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-8 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs font-mono text-[var(--accent-text)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                  <span>{lang === 'en' ? 'Active Closed Testing Recruitment' : 'Perekrutan Penguji Tertutup Aktif'}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {mobileKasir.name} — {lang === 'en' ? 'Needs Testers' : 'Membutuhkan Penguji'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {mobileKasir.shortDescription}{' '}
                  {lang === 'en'
                    ? 'Help us meet the 14-day Google Play Console testing standard and verify offline POS flows.'
                    : 'Bantu kami memenuhi standar 14 hari pengujian Google Play Console. Dapatkan akses prarilis dan bantu menguji alur kasir offline.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                    <span>{lang === 'en' ? '14-day installation commitment' : 'Wajib komitmen 14 hari instalasi'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                    <span>{lang === 'en' ? 'Early pre-release access' : 'Akses prarilis eksklusif'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedTestingProject(mobileKasir)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <Radio className="w-4 h-4" />
                  <span>{lang === 'en' ? `Join ${mobileKasir.name} Tester` : `Daftar Penguji ${mobileKasir.name}`}</span>
                </button>
                <Link
                  to={`/projects/${mobileKasir.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-body)] text-xs font-medium transition-colors"
                >
                  <span>{lang === 'en' ? 'View 14-Day Guidelines' : 'Lihat Ketentuan 14 Hari'}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: WORKLUME HIGHLIGHT */}
      {worklume && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)]">
                  <Briefcase className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>Universal Work &amp; Reporting Platform</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {worklume.name} — {worklume.tagline}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {worklume.shortDescription}{' '}
                  {lang === 'en'
                    ? 'Designed for personal productivity up to multi-organization operations with local-first data management.'
                    : 'Dirancang untuk produktivitas mandiri hingga operasional multi-organisasi dengan kapabilitas local-first data management.'}
                </p>

                <div className="flex flex-wrap gap-2 pt-1 text-xs text-[var(--text-secondary)]">
                  <span>• Universal Reporting</span>
                  <span>• Customizable Templates</span>
                  <span>• Organizational Workspaces</span>
                  <span>• Local-First Data</span>
                </div>
              </div>

              <div className="shrink-0">
                <Link
                  to={`/projects/${worklume.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-heading-primary)] text-sm font-semibold transition-colors"
                >
                  <span>{lang === 'en' ? 'Details & Core Capabilities' : 'Detail & Core Capabilities'}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: IN DEVELOPMENT PROJECTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight mb-1.5">
              {locale.sections.developmentList}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{locale.sections.developmentSub}</p>
          </div>
          <Link
            to="/projects"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:text-[var(--text-heading-primary)] transition-colors underline decoration-[var(--accent-border)] underline-offset-4"
          >
            <span>{locale.sections.viewAllProjects}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {inDevProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* ALL PROJECTS OVERVIEW ROW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight mb-1.5">
              {lang === 'en'
                ? `Core Studio Projects (${allProjects.length}) & ${workspaceProjects.length} Workspace Works`
                : `Proyek Inti Studio (${allProjects.length}) & ${workspaceProjects.length} Karya Workspace`}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {lang === 'en'
                ? `Showing ${allProjects.length} core Google Play projects below. Explore all ${allProjects.length + workspaceProjects.length} real studio & workspace projects in the catalog.`
                : `Menampilkan ${allProjects.length} proyek inti Google Play di bawah. Jelajahi seluruh ${allProjects.length + workspaceProjects.length} proyek nyata studio & workspace di katalog.`}
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:text-[var(--text-heading-primary)] transition-colors underline decoration-[var(--accent-border)] underline-offset-4"
          >
            <span>{lang === 'en' ? 'Open Project Catalog' : 'Buka Katalog Proyek'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* RELEASED ROBLOX GAMES & BLENDER 3D SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6" aria-label="Game Roblox Rilis & Galeri Karya">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight mb-1.5">
            {lang === 'en' ? locale.sections.releasedGamesTitle : 'Game Roblox Rilis Publik'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'en'
              ? locale.sections.releasedGamesSub
              : 'Dua game Roblox publik yang telah dirilis dan dapat dimainkan langsung.'}
          </p>
        </div>

        <div className="space-y-6">
          {releasedGames.map((game) => {
            const slideIdx = activeGalleryIdx[game.id] || 0;
            const activeSlide = game.gallery[slideIdx] || game.gallery[0];
            return (
              <div
                key={game.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] px-3 py-1 text-xs font-mono text-[var(--status-ready-text)]">
                        <span className="h-2 w-2 rounded-full bg-[var(--status-ready-dot)]" />
                        {game.statusLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-mono text-[var(--text-secondary)]">
                        {game.platform}
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                      {game.name}
                    </h3>
                    <p className="text-sm font-medium text-[var(--accent-text)]">{game.tagline}</p>
                    <p className="text-sm text-[var(--text-body)] leading-relaxed">{game.description}</p>

                    <ul className="space-y-2 pt-1">
                      {game.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[var(--text-body)]">
                          <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <SakugaButton href={game.playUrl} target="_blank" variant="primary">
                        <Gamepad2 className="w-4 h-4" />
                        <span>{lang === 'en' ? 'Play on Roblox' : 'Mainkan di Roblox'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </SakugaButton>
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-3">
                    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] aspect-video">
                      <img
                        src={activeSlide.src}
                        alt={activeSlide.caption}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="font-mono">{activeSlide.caption}</span>
                      <span>
                        {slideIdx + 1} / {game.gallery.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {game.gallery.map((img, idx) => (
                        <button
                          key={img.src}
                          type="button"
                          onClick={() => setActiveGalleryIdx((prev) => ({ ...prev, [game.id]: idx }))}
                          className={`overflow-hidden rounded-lg border aspect-video transition-all cursor-pointer ${
                            idx === slideIdx
                              ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/35'
                              : 'border-[var(--border-subtle)] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img src={img.src} alt={img.caption} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* STUDIO SCREENSHOT GALLERY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Galeri Screenshot Proyek">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight mb-1.5">
            {lang === 'en' ? locale.sections.screenshotsTitle : 'Galeri Proyek & Purwarupa Nyata'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'en'
              ? locale.sections.screenshotsSub
              : 'Cuplikan langsung aplikasi mobile, sistem Blender 3D, dan tooling studio yang sedang dibangun.'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {screenshots.map((shot) => (
            <div
              key={shot.id}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden hover:border-[var(--border-highlight)] transition-all"
            >
              <div className="aspect-video bg-[var(--bg-surface)] overflow-hidden">
                <img
                  src={shot.image}
                  alt={shot.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-4 space-y-1.5">
                <span className="inline-block text-[11px] font-mono text-[var(--accent-text)]">{shot.category}</span>
                <h3 className="text-sm font-bold text-[var(--text-heading-primary)]">{shot.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{shot.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* YOUTUBE & CONTENT LAB */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Channel YouTube Studio">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight mb-1.5">
            {lang === 'en' ? locale.sections.youtubeTitle : 'YouTube & Content Lab'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'en'
              ? locale.sections.youtubeSub
              : 'Dokumentasi proses pengembangan game, devlog Roblox, dan storytelling sains visual.'}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {youtubeChannels.map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 flex flex-col justify-between gap-5 hover:border-[var(--border-highlight)] transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-mono border bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent-border)]">
                    {ch.handle}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-metadata)]">YouTube Channel</span>
                </div>
                <h3 className="text-xl font-bold text-[var(--text-heading-primary)]">{ch.name}</h3>
                <p className="text-xs font-medium text-[var(--text-secondary)]">{ch.focus}</p>
                <p className="text-sm text-[var(--text-body)] leading-relaxed">{ch.description}</p>
              </div>
              <div>
                <SakugaButton href={ch.url} target="_blank" variant="secondary">
                  <span>{lang === 'en' ? `Visit ${ch.handle}` : `Kunjungi ${ch.handle}`}</span>
                  <ArrowRight className="w-4 h-4" />
                </SakugaButton>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT PREVIEW & CRAFTSMANSHIP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--accent-text)]">
                <Terminal className="w-3.5 h-3.5" />
                <span>{profile.role}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                {locale.sections.aboutPreviewTitle}
              </h2>
              <p className="text-sm text-[var(--text-body)] leading-relaxed">
                {profile.bio}
              </p>

              <div className="space-y-2 pt-1">
                {profile.philosophy.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-[var(--text-body)]">
                    <Zap className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex items-center gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)] hover:text-[var(--text-heading-primary)] transition-colors underline decoration-[var(--accent-border)] underline-offset-4"
                >
                  <span>{locale.sections.readMoreAbout}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] transition-colors"
                >
                  <span>{lang === 'en' ? 'Feedback & Bug Report Form' : 'Formulir Feedback & Masukan'}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                {lang === 'en' ? 'Studio Engineering Pillars' : 'Pilar Rekayasa Studio'}
              </h3>
              <div className="space-y-2.5">
                <div className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div className="text-xs font-semibold text-[var(--text-heading-primary)] mb-0.5">
                    {lang === 'en' ? '14-Day Closed Testing' : 'Closed Testing 14 Hari'}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {lang === 'en'
                      ? 'Meets the 20-tester requirement for Google Play Console.'
                      : 'Memenuhi persyaratan uji coba 20 penguji Google Play Console.'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div className="text-xs font-semibold text-[var(--text-heading-primary)] mb-0.5">
                    {lang === 'en' ? 'Zero-Cost Architecture' : 'Arsitektur Bebas Biaya'}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    100% Zero-Cost Stack: Cloudflare Pages + Google Apps Script.
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <div className="text-xs font-semibold text-[var(--text-heading-primary)] mb-0.5">Zero Bloatware</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {lang === 'en'
                      ? 'Efficient, lightweight, low memory and battery footprint.'
                      : 'Efisien, ringan, hemat konsumsi memori dan baterai perangkat.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal for closed testing registration */}
      {selectedTestingProject && (
        <RegistrationModal
          isOpen={true}
          onClose={() => setSelectedTestingProject(null)}
          project={selectedTestingProject}
        />
      )}
    </div>
  );
};
