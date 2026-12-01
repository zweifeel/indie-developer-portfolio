import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  CheckCircle2,
  Bug,
  Lightbulb,
  MessageSquare,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useProjects } from '../services/projectService';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLanguage } from '../context/LanguageContext';
import type { ReportType, FeedbackFormValues } from '../types/project';

export const FeedbackPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, locale } = useLanguage();
  const { projects: allProjects } = useProjects();
  const project = allProjects.find((p) => p.slug.toLowerCase() === slug?.toLowerCase());

  usePageMeta({
    title: project
      ? `${lang === 'en' ? 'Feedback & Bug Report' : 'Feedback & Laporan Bug'} — ${project.name}`
      : locale.meta.feedbackTitle,
    description: project
      ? lang === 'en'
        ? `Share feedback, feature suggestions, or bug reports for ${project.name}.`
        : `Sampaikan masukan, saran fitur, atau laporan bug untuk proyek ${project.name}.`
      : locale.meta.feedbackDesc,
    canonicalPath: project ? `/projects/${project.slug}/feedback` : '/projects',
  });

  const [formData, setFormData] = useState<FeedbackFormValues>({
    testerName: '',
    testerEmail: '',
    reportType: 'BUG_REPORT',
    appVersion: project ? project.version : '',
    deviceModel: '',
    androidVersion: '',
    description: '',
    honeypot: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FeedbackFormValues, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7 text-[var(--accent-text)]" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">{locale.errors.projectNotFound}</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
          {locale.errors.projectNotFoundDesc}
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--text-heading-primary)] text-[var(--bg-main)] hover:opacity-90 text-sm font-semibold transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{locale.projectDetail.backToProjects}</span>
        </Link>
      </div>
    );
  }

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FeedbackFormValues, string>> = {};

    if (!formData.testerName.trim()) {
      errs.testerName = locale.errors.requiredField;
    }

    if (!formData.testerEmail.trim()) {
      errs.testerEmail = locale.errors.requiredField;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.testerEmail.trim())) {
        errs.testerEmail = locale.errors.invalidEmail;
      }
    }

    if (!formData.deviceModel.trim()) {
      errs.deviceModel = locale.errors.requiredField;
    }

    if (!formData.androidVersion.trim()) {
      errs.androidVersion = locale.errors.requiredField;
    }

    if (!formData.description.trim()) {
      errs.description = locale.errors.requiredField;
    } else if (formData.description.trim().length < 15) {
      errs.description = locale.errors.minCharDesc;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.honeypot && formData.honeypot.trim().length > 0) {
      setIsSubmitted(true);
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 400);
  };

  const reportTypes: { type: ReportType; label: string; icon: React.ReactNode }[] = [
    {
      type: 'BUG_REPORT',
      label: locale.feedback.types.BUG_REPORT,
      icon: <Bug className="w-4 h-4 text-[var(--accent-text)]" />,
    },
    {
      type: 'FEEDBACK',
      label: locale.feedback.types.FEEDBACK,
      icon: <MessageSquare className="w-4 h-4 text-[var(--accent-text)]" />,
    },
    {
      type: 'FEATURE_SUGGESTION',
      label: locale.feedback.types.FEATURE_SUGGESTION,
      icon: <Lightbulb className="w-4 h-4 text-[var(--accent-text)]" />,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Back Link */}
      <div>
        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] transition-colors underline decoration-[var(--border-default)] hover:decoration-[var(--accent)] underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{locale.feedback.backToDetail} {project.name}</span>
        </Link>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--text-heading-primary)] tracking-tight">
          {locale.feedback.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-body)]">
          {locale.feedback.subtitle}{' '}
          <strong className="text-[var(--text-heading-primary)]">{project.name}</strong>.
        </p>
      </div>

      {!isSubmitted ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-5"
        >
          {/* Honeypot field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="hp_feedback">Honeypot</label>
            <input
              id="hp_feedback"
              type="text"
              tabIndex={-1}
              value={formData.honeypot}
              onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
            />
          </div>

          {/* Project Info Banner */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[var(--text-secondary)]">{locale.feedback.projectLabel}:</span>{' '}
              <strong className="text-[var(--text-heading-primary)] text-sm font-bold ml-1">{project.name}</strong>
              <span className="ml-2 font-mono text-[var(--text-metadata)]">(ID: {project.id})</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span>Status:</span>
              <span className="px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-default)] text-[var(--text-body)] font-mono">
                {locale.statusLabels[project.status]}
              </span>
            </div>
          </div>

          {/* Report Type Selector */}
          <div>
            <label className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-2">
              {locale.feedback.reportTypeLabel} <span className="text-[var(--accent-text)]">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {reportTypes.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setFormData({ ...formData, reportType: item.type })}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                    formData.reportType === item.type
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-heading-primary)] shadow-xs'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tester Identity Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="testerName" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                {locale.feedback.testerNameLabel} <span className="text-[var(--accent-text)]">*</span>
              </label>
              <input
                id="testerName"
                type="text"
                value={formData.testerName}
                onChange={(e) => {
                  setFormData({ ...formData, testerName: e.target.value });
                  if (errors.testerName) setErrors({ ...errors, testerName: undefined });
                }}
                placeholder={locale.feedback.testerNamePlaceholder}
                className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors ${
                  errors.testerName ? 'border-rose-500' : 'border-[var(--border-default)]'
                }`}
                required
              />
              {errors.testerName && (
                <p className="mt-1 text-xs text-rose-500">{errors.testerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="testerEmail" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                {locale.feedback.testerEmailLabel} <span className="text-[var(--accent-text)]">*</span>
              </label>
              <input
                id="testerEmail"
                type="email"
                value={formData.testerEmail}
                onChange={(e) => {
                  setFormData({ ...formData, testerEmail: e.target.value });
                  if (errors.testerEmail) setErrors({ ...errors, testerEmail: undefined });
                }}
                placeholder={locale.feedback.testerEmailPlaceholder}
                className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors ${
                  errors.testerEmail ? 'border-rose-500' : 'border-[var(--border-default)]'
                }`}
                required
              />
              {errors.testerEmail && (
                <p className="mt-1 text-xs text-rose-500">{errors.testerEmail}</p>
              )}
            </div>
          </div>

          {/* Technical Diagnostics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="appVersion" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                {locale.feedback.appVersionLabel}
              </label>
              <input
                id="appVersion"
                type="text"
                value={formData.appVersion}
                onChange={(e) => setFormData({ ...formData, appVersion: e.target.value })}
                placeholder={locale.feedback.appVersionPlaceholder}
                className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] font-mono placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="deviceModel" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                {locale.feedback.deviceModelLabel} <span className="text-[var(--accent-text)]">*</span>
              </label>
              <input
                id="deviceModel"
                type="text"
                value={formData.deviceModel}
                onChange={(e) => {
                  setFormData({ ...formData, deviceModel: e.target.value });
                  if (errors.deviceModel) setErrors({ ...errors, deviceModel: undefined });
                }}
                placeholder={locale.feedback.deviceModelPlaceholder}
                className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors ${
                  errors.deviceModel ? 'border-rose-500' : 'border-[var(--border-default)]'
                }`}
                required
              />
              {errors.deviceModel && (
                <p className="mt-1 text-xs text-rose-500">{errors.deviceModel}</p>
              )}
            </div>

            <div>
              <label htmlFor="androidVersion" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                {locale.feedback.androidVersionLabel} <span className="text-[var(--accent-text)]">*</span>
              </label>
              <input
                id="androidVersion"
                type="text"
                value={formData.androidVersion}
                onChange={(e) => {
                  setFormData({ ...formData, androidVersion: e.target.value });
                  if (errors.androidVersion) setErrors({ ...errors, androidVersion: undefined });
                }}
                placeholder={locale.feedback.androidVersionPlaceholder}
                className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors ${
                  errors.androidVersion ? 'border-rose-500' : 'border-[var(--border-default)]'
                }`}
                required
              />
              {errors.androidVersion && (
                <p className="mt-1 text-xs text-rose-500">{errors.androidVersion}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
              {locale.feedback.descriptionLabel} <span className="text-[var(--accent-text)]">*</span>
            </label>
            <textarea
              id="description"
              rows={5}
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description) setErrors({ ...errors, description: undefined });
              }}
              placeholder={locale.feedback.descriptionPlaceholder}
              className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] transition-colors ${
                errors.description ? 'border-rose-500' : 'border-[var(--border-default)]'
              }`}
              required
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-500">{errors.description}</p>
            )}
          </div>

          {/* Honest info notice */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex gap-2.5 items-center text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
            <span>{locale.feedback.infoNotice}</span>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? locale.feedback.submitting : locale.feedback.submitBtn}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 sm:p-12 text-center shadow-xl space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-[var(--status-ready-text)] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight">
            {locale.feedback.successHeading}
          </h2>
          <p className="text-sm text-[var(--text-body)] max-w-lg mx-auto leading-relaxed">
            {locale.feedback.successDesc}
          </p>
          <div className="pt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                setFormData({
                  ...formData,
                  description: '',
                });
              }}
              className="px-5 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-body)] text-xs font-semibold transition-colors cursor-pointer"
            >
              {locale.feedback.sendAnotherBtn}
            </button>
            <Link
              to={`/projects/${project.slug}`}
              className="px-5 py-2.5 rounded-xl bg-[var(--text-heading-primary)] text-[var(--bg-main)] hover:opacity-90 text-xs font-semibold transition-opacity"
            >
              {locale.feedback.backToDetail} {project.name}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
