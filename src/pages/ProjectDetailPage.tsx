import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  MessageSquarePlus,
  Radio,
  CheckCircle2,
  FileCode2,
  AlertTriangle,
  Clock,
  FileText,
  LayoutTemplate,
  Users,
  Database,
  Cloud,
  Workflow,
  Download,
  MonitorSmartphone,
  Eye,
  Layers,
  Box,
} from 'lucide-react';
import { useProjects } from '../services/projectService';
import {
  fetchPublicProjectProgress,
  fetchAdminProgressPreview,
} from '../services/cmsProgressService';
import { PublicProjectProgress } from '../types/portfolioProgress';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryBadge } from '../components/CategoryBadge';
import { ProjectIcon, ScreenshotImage } from '../components/ProjectMedia';
import { RegistrationModal } from '../components/RegistrationModal';
import { SakugaButton } from '../components/SakugaButton';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLanguage } from '../context/LanguageContext';
import { localizeProjects } from '../data/projectLocalization';
import { ThreeCampusCanvas } from '../components/virtual-office/ThreeCampusCanvas';
import { VIRTUAL_OFFICE_SIMULATION_LABEL } from '../types/virtualOffice';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';
  const { lang, locale } = useLanguage();

  const { projects: rawAllProjects, isUnavailable, refresh } = useProjects();
  const allProjects = useMemo(() => localizeProjects(rawAllProjects, lang), [rawAllProjects, lang]);
  const project = useMemo(
    () => allProjects.find((p) => p.slug.toLowerCase() === slug?.toLowerCase()),
    [allProjects, slug]
  );
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  const [progress, setProgress] = useState<PublicProjectProgress | null>(null);
  const [, setProgressLoading] = useState(false);

  useEffect(() => {
    if (!project) return;
    let isMounted = true;
    setProgressLoading(true);

    const loadProgress = async () => {
      try {
        if (isPreview) {
          const res = await fetchAdminProgressPreview(project.slug);
          if (isMounted && res.success && res.data) {
            setProgress(res.data);
          }
        } else {
          const res = await fetchPublicProjectProgress(project.slug);
          if (isMounted && res.success && res.data) {
            setProgress(res.data);
          }
        }
      } catch {
        // Fail-closed: keep progress null
      } finally {
        if (isMounted) setProgressLoading(false);
      }
    };

    loadProgress();
    return () => {
      isMounted = false;
    };
  }, [project, isPreview]);

  const jsonLd = useMemo(() => {
    if (!project) return null;
    return {
      '@context': 'https://schema.org',
      '@type': project.category === 'GAME' ? 'VideoGame' : 'SoftwareApplication',
      name: project.name,
      description: project.shortDescription,
      operatingSystem: 'Android',
      applicationCategory: project.category === 'GAME' ? 'GameApplication' : 'Application',
      softwareVersion: project.version,
      author: {
        '@type': 'Organization',
        name: 'SleepyKoala Studio',
      },
    };
  }, [project]);

  usePageMeta({
    title: project
      ? isPreview
        ? `[PREVIEW] ${project.name} — ${lang === 'en' ? 'Editorial Preview' : 'Pratinjau Editorial'}`
        : `${project.name} — ${project.tagline || (lang === 'en' ? 'Project Details' : 'Detail Proyek')}`
      : lang === 'en'
        ? 'Project Details'
        : 'Detail Proyek',
    description: project?.shortDescription,
    canonicalPath: project ? `/projects/${project.slug}` : '/projects',
    ogType: 'article',
    jsonLd,
    noindex: isPreview,
  });

  if (isUnavailable) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-heading-primary)] flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7 text-[var(--accent-text)]" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">
          {lang === 'en' ? 'Project Details Unavailable' : 'Layanan Detail Proyek Tidak Tersedia'}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
          {lang === 'en'
            ? 'Project detail information cannot be loaded right now due to a backend server connection issue.'
            : 'Informasi detail proyek tidak dapat dimuat saat ini karena gangguan koneksi ke server backend.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <SakugaButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => refresh()}
          >
            {lang === 'en' ? 'Try Again' : 'Coba Lagi'}
          </SakugaButton>
          <SakugaButton
            to="/projects"
            variant="secondary"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{locale.projectDetail.backToProjects}</span>
          </SakugaButton>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-heading-primary)] flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7 text-[var(--accent-text)]" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">{locale.errors.projectNotFound}</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
          {locale.errors.projectNotFoundDesc}
        </p>
        <SakugaButton
          to="/projects"
          variant="primary"
          size="sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{locale.projectDetail.backToProjects}</span>
        </SakugaButton>
      </div>
    );
  }

  const isReadyForRelease = project.status === 'READY_FOR_RELEASE';
  const isPreRegistration = project.status === 'PRE_REGISTRATION';
  const isClosedTesting = project.status === 'CLOSED_TESTING';
  const isReleased = project.status === 'RELEASED';
  const isInternal = project.status === 'INTERNAL_TESTING';
  const isWip = project.status === 'WORK_IN_PROGRESS';
  const isComingSoon = project.status === 'COMING_SOON';
  const isWorklume = project.slug === 'worklume';

  const getCapabilityIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileText':
        return <FileText className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'LayoutTemplate':
        return <LayoutTemplate className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'Users':
        return <Users className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'Database':
        return <Database className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'Cloud':
        return <Cloud className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'Workflow':
        return <Workflow className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'Download':
        return <Download className="w-4 h-4 text-[var(--accent-text)]" />;
      case 'MonitorSmartphone':
      default:
        return <MonitorSmartphone className="w-4 h-4 text-[var(--accent-text)]" />;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Back Link */}
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] transition-colors underline decoration-[var(--border-default)] underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{locale.projectDetail.backToProjects}</span>
        </Link>
      </div>

      {/* Preview Mode Notification Banner */}
      {isPreview && (
        <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 text-xs text-[var(--text-heading-primary)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
            <div>
              <p className="font-bold tracking-wide">
                {lang === 'en' ? '[PREVIEW MODE] Internal Editorial Review' : '[PREVIEW MODE] Pratinjau Tinjauan Internal'}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                {lang === 'en'
                  ? 'Showing draft and review metadata. This page is protected and excluded from public search indexing.'
                  : 'Menampilkan metadata berstatus draft dan review. Halaman ini terproteksi dan tidak terindeks oleh mesin pencari publik.'}
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] px-2.5 py-1 rounded bg-[var(--bg-card)] text-[var(--accent-text)] border border-[var(--accent-border)] shrink-0">
            NOINDEX
          </span>
        </div>
      )}

      {/* Project Header Banner */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <ProjectIcon
              src={project.icon}
              alt={lang === 'en' ? `${project.name} icon` : `Ikon ${project.name}`}
              name={project.name}
              category={project.category}
              className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {project.name}
                </h1>
                {project.featured && (
                  <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-text)] border border-[var(--accent-border)]">
                    <Sparkles className="w-3 h-3" />
                    {lang === 'en' ? 'Featured' : 'Unggulan'}
                  </span>
                )}
              </div>

              {project.tagline && (
                <p className="text-sm font-mono text-[var(--accent-text)]">{project.tagline}</p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <CategoryBadge category={project.category} />
                <StatusBadge status={project.status} />
                {project.version && (
                  <span className="text-xs font-mono text-[var(--text-metadata)] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    v{project.version}
                  </span>
                )}
                {project.lastUpdated && (
                  <span className="text-xs text-[var(--text-metadata)] flex items-center gap-1 ml-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {locale.projectDetail.updatedLabel}:{' '}
                    {new Date(project.lastUpdated).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Top Actions based on Status */}
          <div className="flex flex-wrap md:flex-col gap-2.5 shrink-0">
            {isReleased && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-[var(--status-ready-text)] text-xs font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready-dot)]" />
                <span>{lang === 'en' ? 'Live on Google Play' : 'Resmi di Google Play'}</span>
              </span>
            )}

            {isReadyForRelease && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-[var(--status-ready-text)] text-xs font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready-dot)]" />
                <span>{locale.projectDetail.readyReleaseBadge}</span>
              </span>
            )}

            {isPreRegistration && project.testingUrl && (
              <SakugaButton
                href={project.testingUrl}
                target="_blank"
                variant="primary"
                size="sm"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{locale.projectDetail.preRegistrationAction}</span>
              </SakugaButton>
            )}
            {isPreRegistration && !project.testingUrl && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-950/70 border border-indigo-700/60 text-indigo-300 text-xs font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                <span>{locale.projectDetail.preRegistrationInfo}</span>
              </span>
            )}

            {(isReleased || isReadyForRelease) && project.playStoreUrl && (
              <SakugaButton
                href={project.playStoreUrl}
                target="_blank"
                variant="primary"
                size="sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{locale.projectDetail.playStoreAction}</span>
              </SakugaButton>
            )}

            {isClosedTesting && project.registrationOpen && (
              <SakugaButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setIsRegisterModalOpen(true)}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{locale.projectDetail.joinTestingAction}</span>
              </SakugaButton>
            )}

            {isClosedTesting && !project.registrationOpen && (
              <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-metadata)] text-xs font-medium">
                {locale.projectDetail.registrationClosed}
              </span>
            )}

            {isInternal && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-body)] text-xs">
                {locale.projectDetail.internalTestingInfo}
              </span>
            )}
            {isWip && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-body)] text-xs font-medium">
                <Clock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                <span>{locale.projectDetail.wipInfo}</span>
              </span>
            )}
            {isComingSoon && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-metadata)] text-xs">
                {locale.projectDetail.comingSoonInfo}
              </span>
            )}

            <SakugaButton
              to={`/projects/${project.slug}/feedback`}
              variant="secondary"
              size="sm"
            >
              <MessageSquarePlus className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>{locale.projectDetail.provideFeedback}</span>
            </SakugaButton>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-10">
          {/* Full Description */}
          <section className="space-y-3.5">
            <h2 className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight">
              {lang === 'en' ? 'Project Overview' : 'Keterangan Proyek'}
            </h2>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-body)] leading-relaxed whitespace-pre-line">
              {project.fullDescription}
            </div>
          </section>

          {/* Worklume Core Capabilities */}
          {isWorklume && project.capabilities && project.capabilities.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {lang === 'en' ? 'Core Capabilities' : 'Kapabilitas Inti'}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {lang === 'en'
                    ? 'Integrated functional architecture for solo productivity and multi-organization operations.'
                    : 'Arsitektur fungsional terintegrasi untuk produktivitas mandiri dan multi-organisasi.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {project.capabilities.map((cap, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-1.5 hover:border-[var(--accent)] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                        {getCapabilityIcon(cap.icon)}
                      </div>
                      <h3 className="text-xs font-semibold text-[var(--text-heading-primary)]">{cap.title}</h3>
                    </div>
                    <p className="text-xs text-[var(--text-body)] leading-relaxed pl-8">
                      {cap.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Worklume Vision */}
          {isWorklume && project.vision && (
            <section className="space-y-3.5">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[var(--accent-text)]" />
                <h2 className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight">
                  {lang === 'en' ? 'Our Vision' : 'Visi Pengembangan'}
                </h2>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-xs text-[var(--text-body)] leading-relaxed italic">
                "{project.vision}"
              </div>
            </section>
          )}

          {/* Technical Highlights */}
          {project.technicalHighlights && project.technicalHighlights.length > 0 && (
            <section className="space-y-3.5">
              <h2 className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{locale.projectDetail.highlights}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.technicalHighlights.map((highlight, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-xs text-[var(--text-body)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Strategic Roadmap */}
          {progress?.roadmap && progress.roadmap.length > 0 && (
            <section className="space-y-4" aria-labelledby="strategic-roadmap-title">
              <div className="flex items-center justify-between">
                <h2 id="strategic-roadmap-title" className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-[var(--accent-text)]" />
                  <span>{lang === 'en' ? 'Strategic Roadmap' : 'Peta Jalan Strategis'}</span>
                </h2>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {progress.roadmap.filter((m) => m.implementationStatus === 'completed').length} / {progress.roadmap.length}{' '}
                  {lang === 'en' ? 'Completed' : 'Selesai'}
                </span>
              </div>

              <div className="space-y-3">
                {progress.roadmap.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-2 hover:border-[var(--border-highlight)] transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                          #{m.order}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-[var(--text-heading-primary)]">{m.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {m.targetQuarter && (
                          <span className="text-[10px] font-mono text-[var(--accent-text)] px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                            {m.targetQuarter}
                          </span>
                        )}
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${
                            m.implementationStatus === 'completed'
                              ? 'bg-[var(--status-ready-bg)] text-[var(--status-ready-text)] border border-[var(--status-ready-border)]'
                              : m.implementationStatus === 'in_progress'
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                              : 'bg-[var(--bg-surface)] text-[var(--text-metadata)] border border-[var(--border-subtle)]'
                          }`}
                        >
                          {m.implementationStatus === 'completed'
                            ? lang === 'en'
                              ? 'Completed'
                              : 'Selesai'
                            : m.implementationStatus === 'in_progress'
                            ? lang === 'en'
                              ? 'In Progress'
                              : 'Dalam Pengerjaan'
                            : lang === 'en'
                            ? 'Planned'
                            : 'Rencana'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-body)] leading-relaxed pl-0.5">{m.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Verified Features Specification */}
          {progress?.features && progress.features.length > 0 && (
            <section className="space-y-4" aria-labelledby="verified-features-title">
              <h2 id="verified-features-title" className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{lang === 'en' ? 'Verified Feature Specifications' : 'Spesifikasi Fitur Terverifikasi'}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {progress.features.map((feat) => (
                  <div
                    key={feat.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-1.5 hover:border-[var(--border-highlight)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[var(--text-heading-primary)]">{feat.title}</h3>
                      {feat.category && (
                        <span className="text-[10px] font-mono text-[var(--accent-text)] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                          {feat.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-body)] leading-relaxed">{feat.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Screenshots Gallery */}
          <section className="space-y-3.5">
            <h2 className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight">
              {locale.projectDetail.screenshots}
            </h2>
            {progress?.screenshots && progress.screenshots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {progress.screenshots.map((shot, idx) => (
                  <div key={shot.id} className="space-y-1.5">
                    <ScreenshotImage
                      src={shot.path}
                      alt={
                        shot.caption ||
                        (lang === 'en'
                          ? `${project.name} Screenshot #${idx + 1}`
                          : `Cuplikan Layar ${project.name} #${idx + 1}`)
                      }
                      index={idx}
                    />
                    {shot.caption && (
                      <p className="text-[11px] text-[var(--text-secondary)] leading-tight px-1">{shot.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : project.screenshots && project.screenshots.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {project.screenshots.map((shot, idx) => (
                  <ScreenshotImage
                    key={idx}
                    src={shot}
                    alt={
                      lang === 'en'
                        ? `${project.name} Screenshot #${idx + 1}`
                        : `Cuplikan Layar ${project.name} #${idx + 1}`
                    }
                    index={idx}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-metadata)]">
                {lang === 'en'
                  ? 'No screenshots have been published for this project yet.'
                  : 'Belum ada screenshot yang dipublikasikan untuk proyek ini.'}
              </div>
            )}
          </section>

          {/* Development Activity & Public Timeline */}
          {progress?.events && progress.events.length > 0 && (
            <section className="space-y-4" aria-labelledby="activity-timeline-title">
              <h2 id="activity-timeline-title" className="text-lg font-bold text-[var(--text-heading-primary)] tracking-tight flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--accent-text)]" />
                <span>{lang === 'en' ? 'Project Development Timeline' : 'Linimasa Perkembangan Proyek'}</span>
              </h2>

              <div className="space-y-3">
                {progress.events.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase text-[var(--accent-text)] px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent-border)]">
                          {evt.eventType.replace('_', ' ')}
                        </span>
                        <h3 className="text-xs sm:text-sm font-semibold text-[var(--text-heading-primary)]">{evt.title}</h3>
                      </div>
                      <p className="text-xs text-[var(--text-body)] leading-relaxed">{evt.description}</p>
                    </div>
                    <span className="text-xs font-mono text-[var(--text-metadata)] shrink-0">
                      {new Date(evt.timestamp).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Col (4) */}
        <div className="lg:col-span-4 space-y-6">
          {isClosedTesting && (
            <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-heading-primary)]">
                <ShieldAlert className="w-4 h-4 text-[var(--accent-text)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  {locale.projectDetail.testingRequirementsTitle}
                </h3>
              </div>
              <ul className="space-y-3 text-xs text-[var(--text-body)] leading-relaxed">
                {locale.projectDetail.testingRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[var(--accent-text)] font-mono font-bold mt-0.5">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
              {project.registrationOpen && (
                <SakugaButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="w-full mt-2"
                >
                  {locale.projectDetail.joinTestingAction}
                </SakugaButton>
              )}
            </div>
          )}

          {isReleased && (
            <div className="rounded-2xl border border-[var(--status-ready-border)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--text-heading-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--status-ready-dot)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--status-ready-text)]">
                  {lang === 'en' ? 'Status: Released' : 'Status: Sudah Dirilis'}
                </h3>
              </div>
              <p className="text-xs text-[var(--text-body)] leading-relaxed">
                {lang === 'en'
                  ? 'This app is officially published and available to download directly on Google Play Store.'
                  : 'Aplikasi ini sudah resmi dirilis dan dapat langsung diunduh melalui Google Play Store.'}
              </p>
              {project.playStoreUrl && (
                <SakugaButton
                  href={project.playStoreUrl}
                  target="_blank"
                  variant="primary"
                  size="sm"
                  className="w-full"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{locale.projectDetail.playStoreAction}</span>
                </SakugaButton>
              )}
            </div>
          )}

          {isReadyForRelease && (
            <div className="rounded-2xl border border-[var(--status-ready-border)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--text-heading-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--status-ready-dot)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--status-ready-text)]">
                  {lang === 'en' ? 'Status: Ready to Release' : 'Status: Siap Rilis'}
                </h3>
              </div>
              <p className="text-xs text-[var(--text-body)] leading-relaxed">
                {locale.projectDetail.readyForReleaseInfo}
              </p>
              {project.playStoreUrl ? (
                <SakugaButton
                  href={project.playStoreUrl}
                  target="_blank"
                  variant="primary"
                  size="sm"
                  className="w-full"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{locale.projectDetail.playStoreAction}</span>
                </SakugaButton>
              ) : (
                <div className="text-[11px] text-[var(--text-secondary)] pt-1">
                  {lang === 'en'
                    ? 'The Google Play Store download link will appear here directly once the public rollout goes live.'
                    : 'Tautan unduhan Play Store akan langsung ditampilkan di halaman ini setelah rilis resmi aktif.'}
                </div>
              )}
            </div>
          )}

          {isWip && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[var(--text-heading-primary)]">
                <Clock className="w-4 h-4 text-[var(--accent-text)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-heading-secondary)]">
                  {lang === 'en' ? 'Status: In Development' : 'Status: Dalam Pengembangan'}
                </h3>
              </div>
              <p className="text-xs text-[var(--text-body)] leading-relaxed">
                {locale.projectDetail.wipInfo}
              </p>
              <div className="text-[11px] text-[var(--text-secondary)] pt-1">
                {lang === 'en'
                  ? 'Tester registration is not open for this project yet.'
                  : 'Pendaftaran tester belum dibuka untuk proyek ini.'}
              </div>
            </div>
          )}

          {/* Metadata Factbox */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4 text-xs">
            <h3 className="font-mono uppercase tracking-wider text-[var(--text-secondary)] text-[11px]">
              {lang === 'en' ? 'Status Metadata' : 'Informasi Status'}
            </h3>
            <div className="space-y-3 divide-y divide-[var(--border-subtle)] text-[var(--text-body)]">
              <div className="pt-2 flex justify-between">
                <span className="text-[var(--text-metadata)]">Slug</span>
                <span className="font-mono text-[var(--text-heading-primary)]">{project.slug}</span>
              </div>
              <div className="pt-2 flex justify-between">
                <span className="text-[var(--text-metadata)]">{locale.projectDetail.category}</span>
                <span>{locale.categoryLabels[project.category]}</span>
              </div>
              <div className="pt-2 flex justify-between">
                <span className="text-[var(--text-metadata)]">{locale.projectDetail.status}</span>
                <span>{locale.statusLabels[project.status]}</span>
              </div>
              {project.testerRequirementDays && isClosedTesting && (
                <div className="pt-2 flex justify-between">
                  <span className="text-[var(--text-metadata)]">{locale.stats.verifiedDays}</span>
                  <span>{project.testerRequirementDays} {lang === 'en' ? 'Days' : 'Hari Berurutan'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Compliance & Policy Links */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3 text-xs">
            <h3 className="font-mono uppercase tracking-wider text-[var(--text-secondary)] text-[11px]">
              {lang === 'en' ? 'Google Play Compliance' : 'Kepatuhan Google Play'}
            </h3>
            <div className="space-y-2 pt-1">
              <Link
                to={`/projects/${project.slug}/privacy`}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-body)] hover:text-[var(--accent-text)] border border-[var(--border-subtle)] transition"
              >
                <span>{locale.footer.privacyPolicy}</span>
                <span className="text-xs">&rarr;</span>
              </Link>
              <Link
                to={`/projects/${project.slug}/delete-account`}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-body)] hover:text-[var(--accent-text)] border border-[var(--border-subtle)] transition"
              >
                <span>{locale.footer.deleteAccount}</span>
                <span className="text-xs">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* VIRTUAL DEVELOPMENT OFFICE — 3D INTERACTIVE WORKSPACE */}
      {project && (
        <section className="pt-8 border-t border-[var(--border-subtle)] space-y-4" aria-labelledby="virtual-office-3d-title">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] backdrop-blur-xs">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-mono font-medium text-[var(--accent-text)] mb-1.5">
                <Sparkles className="w-3 h-3" />
                <span>{VIRTUAL_OFFICE_SIMULATION_LABEL}</span>
              </div>
              <h2 id="virtual-office-3d-title" className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] flex items-center gap-2.5">
                <span>{locale.projectDetail.teamRoomPrefix} {project.name}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-md bg-[var(--bg-surface)] text-[var(--accent-text)] border border-[var(--border-subtle)] font-mono font-normal">
                  {project.category}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {locale.projectDetail.teamRoomSub}
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-heading-primary)] text-xs font-mono font-bold shrink-0">
              <Box className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>{locale.projectDetail.studioWebglBadge}</span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded-full bg-[var(--accent)] text-white font-extrabold">LIVE</span>
            </div>
          </div>
          <ThreeCampusCanvas
            projects={allProjects}
            initialFocusedSlug={project.slug}
          />
        </section>
      )}

      {/* Registration Modal */}
      {isClosedTesting && project.registrationOpen && (
        <RegistrationModal
          isOpen={isRegisterModalOpen}
          onClose={() => setIsRegisterModalOpen(false)}
          project={project}
        />
      )}
    </div>
  );
};
