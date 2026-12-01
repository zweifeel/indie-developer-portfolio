import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Project } from '../types/project';
import { StatusBadge } from './StatusBadge';
import { CategoryBadge } from './CategoryBadge';
import { ProjectIcon } from './ProjectMedia';
import { useLanguage } from '../context/LanguageContext';

interface ProjectCardProps {
  project: Project;
  featuredHighlight?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  featuredHighlight = false,
}) => {
  const { lang } = useLanguage();
  const isReady = project.status === 'READY_FOR_RELEASE';
  const isReleased = project.status === 'RELEASED';
  const isClosedTesting = project.status === 'CLOSED_TESTING';
  const isPreReg = project.status === 'PRE_REGISTRATION';

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl border transition-colors duration-200 ${
        featuredHighlight
          ? 'bg-[var(--bg-card)] border-[var(--border-default)] hover:border-[var(--accent)]'
          : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-highlight)] hover:bg-[var(--bg-card-hover)]'
      } p-6 sm:p-7`}
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3.5">
            <ProjectIcon
              src={project.icon}
              alt={lang === 'en' ? `${project.name} icon` : `Ikon ${project.name}`}
              name={project.name}
              category={project.category}
              className="w-12 h-12"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold tracking-tight text-[var(--text-heading-primary)]">
                  {project.name}
                </h3>
                {project.featured && (
                  <span
                    className="inline-flex items-center rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-mono text-[var(--accent-text)] border border-[var(--accent-border)]"
                    title={lang === 'en' ? 'Featured Project' : 'Proyek Unggulan'}
                  >
                    {lang === 'en' ? 'Featured' : 'Unggulan'}
                  </span>
                )}
              </div>
              {project.tagline && (
                <p className="text-xs font-mono text-[var(--text-secondary)] mt-0.5">{project.tagline}</p>
              )}
              {project.version && (
                <span className="text-xs font-mono text-[var(--text-metadata)]">v{project.version}</span>
              )}
            </div>
          </div>
          <StatusBadge status={project.status} size="sm" />
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <CategoryBadge category={project.category} />
          {isClosedTesting && project.registrationOpen && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>
                {lang === 'en'
                  ? `Needs Testers (${project.testerRequirementDays || 14} Days)`
                  : `Butuh Penguji (${project.testerRequirementDays || 14} Hari)`}
              </span>
            </span>
          )}
          {isReleased && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-ready-text)] bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready-dot)]" />
              <span>{lang === 'en' ? 'Live on Google Play' : 'Tersedia di Google Play'}</span>
            </span>
          )}
          {isReady && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--status-ready-text)] bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready-dot)]" />
              <span>{lang === 'en' ? 'Google Play Ready' : 'Siap Rilis Google Play'}</span>
            </span>
          )}
          {isPreReg && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-body)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>
                {project.testingUrl
                  ? lang === 'en'
                    ? 'Pre-Registration Open'
                    : 'Pra-Registrasi Dibuka'
                  : 'Pre-Registration'}
              </span>
            </span>
          )}
        </div>

        <p className="text-sm text-[var(--text-body)] line-clamp-3 leading-relaxed mb-4">
          {project.shortDescription}
        </p>

        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
        {project.playStoreUrl ? (
          <a
            href={project.playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline underline-offset-4 py-1"
          >
            <span>Google Play</span>
          </a>
        ) : (
          <span className="text-xs text-[var(--text-metadata)]">
            {project.lastUpdated
              ? `Update: ${new Date(project.lastUpdated).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { month: 'short', year: 'numeric' })}`
              : lang === 'en'
                ? 'Active Phase'
                : 'Fase Aktif'}
          </span>
        )}
        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-heading-primary)] hover:text-[var(--accent-text)] transition-colors min-h-[44px] py-2 px-1"
          aria-label={
            lang === 'en'
              ? `View full details for ${project.name}`
              : `Lihat rincian lengkap proyek ${project.name}`
          }
        >
          <span className="underline decoration-[var(--border-default)] underline-offset-4 group-hover:decoration-[var(--accent)]">
            {lang === 'en' ? 'Project Details' : 'Detail Proyek'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-[var(--accent-text)]" />
        </Link>
      </div>
    </article>
  );
};
