import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Layers, XCircle, AlertTriangle } from 'lucide-react';
import { useProjects } from '../services/projectService';
import { ProjectCard } from '../components/ProjectCard';
import { useLanguage } from '../context/LanguageContext';
import { usePageMeta } from '../hooks/usePageMeta';
import type { ProjectCategory, ProjectStatus } from '../types/project';

type CategoryFilter = ProjectCategory | 'ALL';
type StatusFilter = ProjectStatus | 'ALL';

export const ProjectsPage: React.FC = () => {
  const { locale } = useLanguage();
  const id = locale;
  usePageMeta({
    title: locale.meta.projectsTitle,
    description: locale.meta.projectsDesc,
    canonicalPath: '/projects',
  });

  const { projects: allProjects, isUnavailable, refresh } = useProjects();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL-driven filter states
  const categoryParam = (searchParams.get('category') as CategoryFilter) || 'ALL';
  const statusParam = (searchParams.get('status') as StatusFilter) || 'ALL';
  const queryParam = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(queryParam);

  // Sync state if URL changes externally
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

  // Filtered projects computation
  const filteredProjects = useMemo(() => {
    return allProjects.filter((project) => {
      // Category filter
      if (categoryParam !== 'ALL' && project.category !== categoryParam) {
        return false;
      }

      // Status filter
      if (statusParam !== 'ALL' && project.status !== statusParam) {
        return false;
      }

      // Search query filter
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

  const categoryOptions: { key: CategoryFilter; label: string }[] = [
    { key: 'ALL', label: locale.filters.categoryAll },
    { key: 'GAME', label: locale.filters.categoryGame },
    { key: 'APPLICATION', label: locale.filters.categoryApp },
  ];

  const statusOptions: { key: StatusFilter; label: string }[] = [
    { key: 'ALL', label: locale.filters.statusAll },
    { key: 'READY_FOR_RELEASE', label: locale.filters.statusReadyForRelease },
    { key: 'RELEASED', label: locale.filters.statusReleased },
    { key: 'PRE_REGISTRATION', label: id.filters.statusPreRegistration },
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[#272B35] bg-[#181B21] text-xs font-mono text-[#D97757] mb-3">
          <Layers className="w-3.5 h-3.5 text-[#D97757]" />
          <span>Google Play &amp; Platform Studio Directory</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F2F0EB] tracking-tight">
          {locale.projectsPage.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#D6D3CD] max-w-2xl leading-relaxed">
          {locale.projectsPage.subtitle}
        </p>
      </div>

      {/* Control Bar: Search + Filter Tabs */}
      <div className="rounded-2xl border border-[#272B35] bg-[#181B21] p-4 sm:p-6 space-y-5">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <label htmlFor="search-projects" className="sr-only">
            {locale.projectsPage.searchPlaceholder}
          </label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78756F]" />
          <input
            id="search-projects"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              updateFilters(undefined, undefined, e.target.value);
            }}
            placeholder={locale.projectsPage.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111317] border border-[#272B35] text-sm text-[#F2F0EB] placeholder-[#78756F] focus:outline-hidden focus:ring-2 focus:ring-[#D97757] transition-colors"
          />
        </form>

        {/* Filter Rows */}
        <div className="space-y-3 pt-1">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[#9E9B95] mr-1 flex items-center gap-1.5">
              <Filter className="w-3 h-3 text-[#D97757]" />
              {locale.projectsPage.categoryLabel}:
            </span>
            {categoryOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => updateFilters(opt.key, undefined, undefined)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  categoryParam === opt.key
                    ? 'bg-[#F2F0EB] text-[#111317] font-semibold'
                    : 'bg-[#111317] border border-[#272B35] text-[#9E9B95] hover:text-[#F2F0EB] hover:bg-[#1C2029]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[#9E9B95] mr-1">{locale.projectsPage.statusLabel}:</span>
            {statusOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => updateFilters(undefined, opt.key, undefined)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  statusParam === opt.key
                    ? 'bg-[#F2F0EB] text-[#111317] font-semibold'
                    : 'bg-[#111317] border border-[#272B35] text-[#9E9B95] hover:text-[#F2F0EB] hover:bg-[#1C2029]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Filter Clear Info */}
        {hasActiveFilters && (
          <div className="pt-2 border-t border-[#272B35] flex items-center justify-between text-xs text-[#9E9B95]">
            <span>
              {locale.projectsPage.showingCount} <strong className="text-[#F2F0EB]">{filteredProjects.length}</strong> {locale.projectsPage.ofTotal}{' '}
              {allProjects.length} {locale.projectsPage.projectsUnit}
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-[#D97757] hover:text-[#F2F0EB] font-medium underline decoration-[#D97757]/50 underline-offset-4 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{locale.projectsPage.resetFilter}</span>
            </button>
          </div>
        )}
      </div>

      {/* Projects Grid */}
      {isUnavailable ? (
        <div className="rounded-2xl border border-amber-900/60 bg-amber-950/20 py-16 px-6 text-center">
          <AlertTriangle className="w-10 h-10 mx-auto text-amber-400 mb-3" />
          <h2 className="text-lg font-bold text-[#F5F5F4] mb-1">Layanan Katalog Sementara Tidak Tersedia</h2>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto mb-6">
            Gagal memuat katalog proyek karena kendala koneksi ke server backend. Silakan periksa koneksi Anda atau coba beberapa saat lagi.
          </p>
          <button
            type="button"
            onClick={() => refresh()}
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : allProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-800 bg-[#0f1118] py-16 px-6 text-center">
          <Layers className="w-10 h-10 mx-auto text-stone-600 mb-3" />
          <h2 className="text-lg font-bold text-[#F5F5F4] mb-1">Belum Ada Proyek Publik</h2>
          <p className="text-sm text-[#A8A29E] max-w-md mx-auto">
            Saat ini belum ada proyek yang dipublikasikan ke katalog.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#272B35] bg-[#181B21] py-16 px-6 text-center">
          <Layers className="w-10 h-10 mx-auto text-[#78756F] mb-3" />
          <h2 className="text-lg font-bold text-[#F2F0EB] mb-1">{locale.projectsPage.emptyTitle}</h2>
          <p className="text-sm text-[#9E9B95] max-w-md mx-auto mb-6">
            {locale.projectsPage.emptyDesc}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-4 py-2 rounded-xl bg-[#F2F0EB] hover:bg-white text-[#111317] text-xs font-semibold transition-colors"
          >
            {locale.projectsPage.resetFilter}
          </button>
        </div>
      )}
    </div>
  );
};
