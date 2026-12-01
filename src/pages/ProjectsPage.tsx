import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Layers, XCircle, AlertTriangle, ExternalLink, FolderGit2 } from 'lucide-react';
import { useProjects } from '../services/projectService';
import { ProjectCard } from '../components/ProjectCard';
import { SakugaButton } from '../components/SakugaButton';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { getLocalizedWorkspaceCatalog, type WorkspaceDomain } from '../data/workspaceCatalog';
import { localizeProjects } from '../data/projectLocalization';
import type { ProjectCategory, ProjectStatus } from '../types/project';

type CategoryFilter = ProjectCategory | WorkspaceDomain | 'ALL';
type StatusFilter = ProjectStatus | 'ALL';

export const ProjectsPage: React.FC = () => {
  const { lang, locale } = useLanguage();
  const workspaceProjects = useMemo(() => getLocalizedWorkspaceCatalog(lang), [lang]);
  usePageMeta({
    title: locale.meta.projectsTitle,
    description: locale.meta.projectsDesc,
    canonicalPath: '/projects',
  });

  const { projects: rawAllProjects, isUnavailable, refresh } = useProjects();
  const allProjects = useMemo(() => localizeProjects(rawAllProjects, lang), [rawAllProjects, lang]);
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = (searchParams.get('category') as CategoryFilter) || 'ALL';
  const statusParam = (searchParams.get('status') as StatusFilter) || 'ALL';
  const queryParam = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(queryParam);

  useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  const updateFilters = (newCategory?: string, newStatus?: string, newQ?: string) => {
    const params = new URLSearchParams(searchParams);

    if (newCategory !== undefined) {
      if (newCategory === 'ALL') params.delete('category');
      else params.set('category', newCategory);
    }

    if (newStatus !== undefined) {
      if (newStatus === 'ALL') params.delete('status');
      else params.set('status', newStatus);
    }

    if (newQ !== undefined) {
      if (!newQ.trim()) params.delete('q');
      else params.set('q', newQ.trim());
    }

    setSearchParams(params, { replace: true });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters(undefined, undefined, searchQuery);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSearchParams(new URLSearchParams());
  };

  const filteredProjects = useMemo(() => {
    return allProjects.filter((project) => {
      if (categoryParam !== 'ALL') {
        if (categoryParam === 'GAME' || categoryParam === 'APPLICATION') {
          if (project.category !== categoryParam) return false;
        } else {
          return false;
        }
      }

      if (statusParam !== 'ALL' && project.status !== statusParam) {
        return false;
      }

      if (queryParam) {
        const q = queryParam.toLowerCase();
        const matchesName = project.name.toLowerCase().includes(q);
        const matchesDesc = project.shortDescription.toLowerCase().includes(q);
        const matchesTagline = project.tagline?.toLowerCase().includes(q) ?? false;
        const matchesTags = project.tags?.some((t) => t.toLowerCase().includes(q)) ?? false;
        if (!matchesName && !matchesDesc && !matchesTagline && !matchesTags) {
          return false;
        }
      }

      return true;
    });
  }, [allProjects, categoryParam, statusParam, queryParam]);

  const filteredWorkspaceProjects = useMemo(() => {
    return workspaceProjects.filter((item) => {
      if (categoryParam !== 'ALL') {
        if (categoryParam === 'APPLICATION') {
          if (item.domain !== 'APPLICATION' && item.domain !== 'DESKTOP_WEB') return false;
        } else if (item.domain !== categoryParam) {
          return false;
        }
      }

      if (statusParam !== 'ALL') {
        if (statusParam === 'RELEASED') {
          if (!item.externalUrl) return false;
        } else {
          return false;
        }
      }

      if (queryParam) {
        const q = queryParam.toLowerCase();
        const inName = item.name.toLowerCase().includes(q);
        const inSummary = item.summary.toLowerCase().includes(q);
        const inStack = item.engineOrStack.toLowerCase().includes(q);
        if (!inName && !inSummary && !inStack) return false;
      }

      return true;
    });
  }, [workspaceProjects, categoryParam, statusParam, queryParam]);

  const categoryOptions: { key: CategoryFilter; label: string }[] = [
    { key: 'ALL', label: locale.filters.categoryAll },
    { key: 'GAME', label: locale.filters.categoryGame },
    { key: 'APPLICATION', label: locale.filters.categoryApp },
    { key: 'MEDIA_YT', label: lang === 'en' ? 'YouTube & 3D Shorts' : 'YouTube & Animasi 3D' },
    { key: 'DIGITAL_PRODUCT', label: lang === 'en' ? 'Digital Products' : 'Produk Digital' },
    { key: 'AI_TOOLING', label: lang === 'en' ? 'AI & Studio Tools' : 'AI & Sistem Otomasi' },
  ];

  const statusOptions: { key: StatusFilter; label: string }[] = [
    { key: 'ALL', label: locale.filters.statusAll },
    { key: 'READY_FOR_RELEASE', label: locale.filters.statusReadyForRelease },
    { key: 'RELEASED', label: locale.filters.statusReleased },
    { key: 'PRE_REGISTRATION', label: locale.filters.statusPreRegistration },
    { key: 'CLOSED_TESTING', label: locale.filters.statusClosedTesting },
    { key: 'INTERNAL_TESTING', label: locale.filters.statusInternalTesting },
    { key: 'WORK_IN_PROGRESS', label: locale.filters.statusWip },
    { key: 'COMING_SOON', label: locale.filters.statusComingSoon },
  ];

  const hasActiveFilters = categoryParam !== 'ALL' || statusParam !== 'ALL' || Boolean(queryParam);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-mono text-[var(--accent-text)] mb-3">
          <Layers className="w-3.5 h-3.5" />
          <span>
            {lang === 'en'
              ? 'Google Play & Studio Project Directory'
              : 'Direktori Proyek Google Play & Studio'}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-heading-primary)] tracking-tight">
          {locale.projectsPage.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-body)] max-w-2xl leading-relaxed">
          {locale.projectsPage.subtitle}
        </p>
      </div>

      {/* Control Bar: Search + Filter Tabs */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-6 space-y-5">
        <form onSubmit={handleSearchSubmit} className="relative">
          <label htmlFor="search-projects" className="sr-only">
            {locale.projectsPage.searchPlaceholder}
          </label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-metadata)]" />
          <input
            id="search-projects"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              updateFilters(undefined, undefined, e.target.value);
            }}
            placeholder={locale.projectsPage.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors"
          />
        </form>

        <div className="space-y-3 pt-1">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[var(--text-secondary)] mr-1 flex items-center gap-1.5">
              <Filter className="w-3 h-3 text-[var(--accent-text)]" />
              {locale.projectsPage.categoryLabel}:
            </span>
            {categoryOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => updateFilters(opt.key, undefined, undefined)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  categoryParam === opt.key
                    ? 'bg-[var(--accent)] text-white font-semibold'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[var(--text-secondary)] mr-1">{locale.projectsPage.statusLabel}:</span>
            {statusOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => updateFilters(undefined, opt.key, undefined)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  statusParam === opt.key
                    ? 'bg-[var(--accent)] text-white font-semibold'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Filter Clear Info */}
        {hasActiveFilters && (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>
              {locale.projectsPage.showingCount}{' '}
              <strong className="text-[var(--text-heading-primary)]">
                {filteredProjects.length + filteredWorkspaceProjects.length}
              </strong>{' '}
              {locale.projectsPage.ofTotal} {allProjects.length + workspaceProjects.length} {locale.projectsPage.projectsUnit}
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-[var(--accent-text)] hover:text-[var(--text-heading-primary)] font-medium underline decoration-[var(--accent-border)] underline-offset-4 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{locale.projectsPage.resetFilter}</span>
            </button>
          </div>
        )}
      </div>

      {/* Projects Grid */}
      {isUnavailable ? (
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] py-16 px-6 text-center">
          <AlertTriangle className="w-10 h-10 mx-auto text-[var(--accent-text)] mb-3" />
          <h2 className="text-lg font-bold text-[var(--text-heading-primary)] mb-1">
            {lang === 'en' ? 'Catalog Service Temporarily Unavailable' : 'Layanan Katalog Sementara Tidak Tersedia'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
            {lang === 'en'
              ? 'Failed to load the project catalog due to a backend connection issue. Please check your connection or try again shortly.'
              : 'Gagal memuat katalog proyek karena kendala koneksi ke server backend. Silakan periksa koneksi Anda atau coba beberapa saat lagi.'}
          </p>
          <SakugaButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => refresh()}
          >
            {lang === 'en' ? 'Try Again' : 'Coba Lagi'}
          </SakugaButton>
        </div>
      ) : filteredProjects.length > 0 || filteredWorkspaceProjects.length > 0 ? (
        <div className="space-y-12">
          {filteredProjects.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--text-heading-primary)]">
                  {lang === 'en'
                    ? `Core Studio & Google Play Projects (${filteredProjects.length})`
                    : `Proyek Inti Google Play & Studio (${filteredProjects.length})`}
                </h2>
                <span className="text-xs font-mono text-[var(--text-metadata)]">
                  {lang === 'en' ? 'Interactive Detail, CMS & Closed Testing' : 'Detail Interaktif, CMS & Closed Testing'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>
          )}

          {filteredWorkspaceProjects.length > 0 && (
            <section className="space-y-4" data-testid="workspace-catalog-section">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--text-heading-primary)] flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>
                    {lang === 'en'
                      ? `Full Studio Workspace Catalog (${filteredWorkspaceProjects.length})`
                      : `Katalog Lengkap Proyek Workspace (${filteredWorkspaceProjects.length})`}
                  </span>
                </h2>
                <span className="text-xs font-mono text-[var(--text-metadata)]">
                  {lang === 'en'
                    ? `${allProjects.length + workspaceProjects.length} total verified projects`
                    : `Total ${allProjects.length + workspaceProjects.length} proyek terverifikasi`}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredWorkspaceProjects.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-highlight)] hover:bg-[var(--bg-card-hover)] p-6 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.icon}
                            alt={item.name}
                            className="w-12 h-12 rounded-xl object-cover border border-[var(--border-default)] bg-[var(--bg-surface)] shrink-0"
                            loading="lazy"
                          />
                          <div>
                            <h3 className="text-base font-bold text-[var(--text-heading-primary)] leading-snug">
                              {item.name}
                            </h3>
                            <p className="text-[11px] font-mono text-[var(--text-metadata)] mt-0.5">
                              {item.engineOrStack}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <span className="inline-flex items-center rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2 py-0.5 text-[10px] font-mono font-semibold text-[var(--accent-text)]">
                          {item.statusLabel}
                        </span>
                      </div>

                      <p className="text-sm text-[var(--text-body)] leading-relaxed mb-3">{item.summary}</p>

                      <ul className="space-y-1 text-xs text-[var(--text-secondary)] mb-4">
                        {item.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-1.5">
                            <span className="text-[var(--accent-text)] font-bold">•</span>
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {item.externalUrl && (
                      <div className="pt-3 border-t border-[var(--border-subtle)]">
                        <SakugaButton
                          href={item.externalUrl}
                          target="_blank"
                          variant="secondary"
                          size="xs"
                        >
                          <span>{lang === 'en' ? 'Open Public Link' : 'Buka Tautan Publik'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </SakugaButton>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : allProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-card)] py-16 px-6 text-center">
          <Layers className="w-10 h-10 mx-auto text-[var(--text-metadata)] mb-3" />
          <h2 className="text-lg font-bold text-[var(--text-heading-primary)] mb-1">
            {lang === 'en' ? 'No Public Projects Yet' : 'Belum Ada Proyek Publik'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            {lang === 'en'
              ? 'No projects have been published to the catalog yet.'
              : 'Saat ini belum ada proyek yang dipublikasikan ke katalog.'}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-card)] py-16 px-6 text-center">
          <Layers className="w-10 h-10 mx-auto text-[var(--text-metadata)] mb-3" />
          <h2 className="text-lg font-bold text-[var(--text-heading-primary)] mb-1">{locale.projectsPage.emptyTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6">
            {locale.projectsPage.emptyDesc}
          </p>
          <SakugaButton
            type="button"
            variant="primary"
            size="sm"
            onClick={clearAllFilters}
          >
            {locale.projectsPage.resetFilter}
          </SakugaButton>
        </div>
      )}
    </div>
  );
};
