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
  const isClosedTesting = project.status === 'CLOSED_TESTING';
  const isPreReg = project.status === 'PRE_REGISTRATION';

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl border transition-colors duration-200 ${
        featuredHighlight
          ? 'bg-[#1C2029] border-[#3A404E] hover:border-[#D97757]/60'
          : 'bg-[#181B21] border-[#272B35] hover:border-[#3A404E] hover:bg-[#1C2029]'
      } p-6 sm:p-7`}
    >
      <div>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3.5">
            <ProjectIcon
              src={project.icon}
              alt={`Ikon ${project.name}`}
              name={project.name}
              category={project.category}
              className="w-12 h-12"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold tracking-tight text-[#F2F0EB]">
                  {project.name}
                </h3>
                {project.featured && (
                  <span
                    className="inline-flex items-center rounded-md bg-[#111317] px-2 py-0.5 text-[10px] font-mono text-[#D97757] border border-[#D97757]/35"
                    title={lang === 'en' ? 'Featured Project' : 'Proyek Unggulan'}
                  >
                    {lang === 'en' ? 'Featured' : 'Unggulan'}
                  </span>
                )}
              </div>
              {project.tagline && (
                <p className="text-xs font-mono text-[#7FA1C3] mt-0.5">{project.tagline}</p>
              )}
              {project.version && (
                <span className="text-xs font-mono text-[#78756F]">v{project.version}</span>
              )}
            </div>
          </div>
          <StatusBadge status={project.status} size="sm" />
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <CategoryBadge category={project.category} />
          {isClosedTesting && project.registrationOpen && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#D97757] bg-[#111317] border border-[#D97757]/40 rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D97757]" />
              <span>
                {lang === 'en'
                  ? `Needs Testers (${project.testerRequirementDays || 14} Days)`
                  : `Butuh Penguji (${project.testerRequirementDays || 14} Hari)`}
              </span>
            </span>
          )}
          {isReady && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B9E78] bg-[#111317] border border-[#6B9E78]/40 rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6B9E78]" />
              <span>{lang === 'en' ? 'Google Play Ready' : 'Siap Rilis Google Play'}</span>
            </span>
          )}
          {isPreReg && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7FA1C3] bg-[#111317] border border-[#7FA1C3]/40 rounded-md px-2 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7FA1C3]" />
              <span>{project.testingUrl ? 'Pra-Registrasi Dibuka' : 'Pre-Registration'}</span>
            </span>
          )}
        </div>

        <p className="text-sm text-[#D6D3CD] line-clamp-3 leading-relaxed mb-4">
          {project.shortDescription}
        </p>

        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#111317] border border-[#272B35] text-[#9E9B95]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#272B35] flex items-center justify-between">
        <span className="text-xs text-[#78756F]">
          {project.lastUpdated
            ? `Update: ${new Date(project.lastUpdated).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { month: 'short', year: 'numeric' })}`
            : lang === 'en'
              ? 'Active Phase'
              : 'Fase Aktif'}
        </span>
        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F0EB] hover:text-[#D97757] transition-colors min-h-[44px] py-2 px-1"
          aria-label={`Lihat rincian lengkap proyek ${project.name}`}
        >
          <span className="underline decoration-[#3A404E] underline-offset-4 group-hover:decoration-[#D97757]">
            {lang === 'en' ? 'Project Details' : 'Detail Proyek'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 text-[#D97757]" />
        </Link>
      </div>
    </article>
  );
};
