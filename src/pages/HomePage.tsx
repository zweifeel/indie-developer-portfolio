import React, { useState, useMemo } from 'react';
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
import { localizeProjects } from '../data/projectLocalization';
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

  const { projects: rawAllProjects, isUnavailable, refresh } = useProjects();
  const allProjects = useMemo(() => localizeProjects(rawAllProjects, lang), [rawAllProjects, lang]);
  const { settings } = useSiteSettings();
  const readyProjects = allProjects.filter((p) => p.status === 'READY_FOR_RELEASE');
  const closedTestingProjects = allProjects.filter((p) => p.status === 'CLOSED_TESTING');
  const inDevProjects = allProjects.filter((p) => p.status === 'WORK_IN_PROGRESS');
  const stats = calculateProjectStatistics(allProjects);

  const [selectedTestingProject, setSelectedTestingProject] = useState<Project | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<Record<string, number>>({});

  const mobileKasir = closedTestingProjects.find((p) => p.registrationOpen) || closedTestingProjects[0];
  const dompetNalar =
    allProjects.find((p) => p.slug === 'dompetnalar') ||
    allProjects.find((p) => p.status === 'RELEASED') ||
    readyProjects[0];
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
                <SakugaButton
                  type="button"
                  variant="secondary"
                  onClick={() => setSelectedTestingProject(mobileKasir)}
                >
                  <Radio className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  <span>{lang === 'en' ? `Join ${mobileKasir.name} Tester` : `Daftar Tester ${mobileKasir.name}`}</span>
                </SakugaButton>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC STATISTICS — Clean Monochrome Grid */}
      <section
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-label={lang === 'en' ? 'Project Statistics' : 'Statistik Proyek'}
      >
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
            <SakugaButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => refresh()}
              className="shrink-0"
            >
              {lang === 'en' ? 'Try Again' : 'Coba Lagi'}
            </SakugaButton>
          </div>
        </section>
      )}

      {/* SECTION 1: DOMPETNALAR SPOTLIGHT (RELEASED / READY_FOR_RELEASE) */}
      {dompetNalar && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-xs font-mono text-[var(--status-ready-text)]">
                  <span className="h-2 w-2 rounded-full bg-[var(--status-ready-dot)]" />
                  <span>
                    {dompetNalar.status === 'RELEASED'
                      ? lang === 'en'
                        ? 'Officially Released on Google Play'
                        : 'Resmi Dirilis di Google Play'
                      : lang === 'en'
                        ? 'Closed Testing Completed'
                        : 'Tahap Closed Testing Selesai'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {dompetNalar.name} —{' '}
                  {dompetNalar.status === 'RELEASED'
                    ? lang === 'en'
                      ? 'Now Live on Google Play'
                      : 'Sudah Dirilis di Google Play'
                    : lang === 'en'
                      ? 'Google Play Ready'
                      : 'Siap Rilis Google Play'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {dompetNalar.shortDescription}{' '}
                  {dompetNalar.status === 'RELEASED'
                    ? lang === 'en'
                      ? 'Now officially published on Google Play Store and ready to download on Android devices.'
                      : 'Kini telah resmi dirilis di Google Play Store dan dapat langsung diunduh di perangkat Android.'
                    : lang === 'en'
                      ? 'All 14-day closed testing criteria have been fulfilled and the release is queued for Google Play Store.'
                      : 'Seluruh kriteria pengujian tertutup 14 hari telah dipenuhi dan saat ini dalam antrean peluncuran publik Google Play Store.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)] shrink-0" />
                    <span>
                      {dompetNalar.status === 'RELEASED'
                        ? lang === 'en'
                          ? 'Live on Google Play Store'
                          : 'Tersedia resmi di Google Play Store'
                        : lang === 'en'
                          ? 'Google Play closed testing completed'
                          : 'Closed testing Google Play tuntas'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)] shrink-0" />
                    <span>
                      {dompetNalar.status === 'RELEASED'
                        ? lang === 'en'
                          ? 'Offline-first finance & debt payoff planner'
                          : 'Perencana keuangan & pelunasan utang offline-first'
                        : lang === 'en'
                          ? 'Public launch preparation'
                          : 'Persiapan peluncuran publik'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                {dompetNalar.playStoreUrl && (
                  <SakugaButton
                    href={dompetNalar.playStoreUrl}
                    target="_blank"
                    variant="primary"
                  >
                    <span>{locale.projectDetail.playStoreAction}</span>
                    <ArrowRight className="w-4 h-4" />
                  </SakugaButton>
                )}
                <SakugaButton
                  to={`/projects/${dompetNalar.slug}`}
                  variant="secondary"
                >
                  <span>{lang === 'en' ? `${dompetNalar.name} Details` : `Detail ${dompetNalar.name}`}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
                </SakugaButton>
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
                <SakugaButton
                  type="button"
                  variant="primary"
                  onClick={() => setSelectedTestingProject(mobileKasir)}
                >
                  <Radio className="w-4 h-4" />
                  <span>{lang === 'en' ? `Join ${mobileKasir.name} Tester` : `Daftar Penguji ${mobileKasir.name}`}</span>
                </SakugaButton>
                <SakugaButton
                  to={`/projects/${mobileKasir.slug}`}
                  variant="secondary"
                  size="sm"
                >
                  <span>{lang === 'en' ? 'View 14-Day Guidelines' : 'Lihat Ketentuan 14 Hari'}</span>
                </SakugaButton>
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
                  <span>
                    {lang === 'en'
                      ? 'Universal Work & Reporting Platform'
                      : 'Platform Kerja & Pelaporan Universal'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {worklume.name} — {worklume.tagline}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">
                  {worklume.shortDescription}{' '}
                  {lang === 'en'
                    ? 'Designed for personal productivity up to multi-organization operations with local-first data management.'
                    : 'Dirancang untuk produktivitas mandiri hingga operasional multi-organisasi dengan manajemen data local-first.'}
                </p>

                <div className="flex flex-wrap gap-2 pt-1 text-xs text-[var(--text-secondary)]">
                  <span>{lang === 'en' ? '• Universal Reporting' : '• Pelaporan Universal'}</span>
                  <span>{lang === 'en' ? '• Customizable Templates' : '• Template Fleksibel'}</span>
                  <span>{lang === 'en' ? '• Organizational Workspaces' : '• Workspace Organisasi'}</span>
                  <span>{lang === 'en' ? '• Local-First Data' : '• Data Local-First'}</span>
                </div>
              </div>

              <div className="shrink-0">
                <SakugaButton
                  to={`/projects/${worklume.slug}`}
                  variant="secondary"
                >
                  <span>{lang === 'en' ? 'Details & Core Capabilities' : 'Detail & Kapabilitas Inti'}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
                </SakugaButton>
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
          <SakugaButton
            to="/projects"
            variant="secondary"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <span>{locale.sections.viewAllProjects}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </SakugaButton>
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
          <SakugaButton
            to="/projects"
            variant="secondary"
            size="sm"
          >
            <span>{lang === 'en' ? 'Open Project Catalog' : 'Buka Katalog Proyek'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </SakugaButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* RELEASED ROBLOX GAMES & BLENDER 3D SHOWCASE */}
      <section
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6"
        aria-label={lang === 'en' ? 'Released Roblox Games & Showcase' : 'Game Roblox Rilis & Galeri Karya'}
      >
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
      <section
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-label={lang === 'en' ? 'Project Screenshot Gallery' : 'Galeri Screenshot Proyek'}
      >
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
      <section
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-label={lang === 'en' ? 'Studio YouTube Channels' : 'Channel YouTube Studio'}
      >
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
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden flex flex-col justify-between hover:border-[var(--border-highlight)] transition-all"
            >
              <div>
                <div className="relative aspect-[21/8] w-full bg-[var(--bg-surface)] overflow-hidden border-b border-[var(--border-subtle)]">
                  <img
                    src={ch.bannerImage}
                    alt={`${ch.name} YouTube banner`}
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg-card)]/80 via-transparent to-transparent" />
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={ch.logoImage}
                        alt={`${ch.name} logo`}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[var(--border-default)] bg-[var(--bg-surface)] shrink-0 shadow-xs"
                      />
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-[var(--text-heading-primary)] truncate">
                          {ch.name}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-[11px] font-mono border bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent-border)]">
                          {ch.handle}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-[var(--text-metadata)] shrink-0">
                      YouTube
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">{ch.focus}</p>
                  <p className="text-sm text-[var(--text-body)] leading-relaxed">{ch.description}</p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-1">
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

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <SakugaButton to="/about" variant="secondary" size="sm">
                  <span>{locale.sections.readMoreAbout}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </SakugaButton>
                <SakugaButton to="/projects" variant="secondary" size="sm">
                  <span>{lang === 'en' ? 'Feedback & Bug Report Form' : 'Formulir Feedback & Masukan'}</span>
                </SakugaButton>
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
