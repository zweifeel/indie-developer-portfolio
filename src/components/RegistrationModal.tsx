import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, ShieldAlert, Sparkles, Send, AlertCircle, Info } from 'lucide-react';
import type { Project, RegistrationFormValues } from '../types/project';
import { useLanguage } from '../context/LanguageContext';
import { registerTester, type RegistrationResponse } from '../services/registrationService';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  project,
}) => {
  const { lang, locale } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [formData, setFormData] = useState<RegistrationFormValues>({
    testerName: '',
    testerEmail: '',
    honeypot: '',
  });

  const [errors, setErrors] = useState<{ testerName?: string; testerEmail?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<RegistrationResponse | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormData({ testerName: '', testerEmail: '', honeypot: '' });
    setErrors({});
    setServerError(null);
    setIsSubmitted(false);
    setIsSubmitting(false);
    setSubmissionResult(null);

    const el = dialogRef.current;
    if (!el) return;
    el.setAttribute('closedby', 'any');
    if (!el.open) {
      if (typeof el.showModal === 'function') {
        el.showModal();
      } else {
        el.setAttribute('open', '');
      }
    }

    return () => {
      if (typeof el.close === 'function' && el.open) {
        el.close();
      } else {
        el.removeAttribute('open');
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const newErrors: { testerName?: string; testerEmail?: string } = {};

    if (!formData.testerName.trim()) {
      newErrors.testerName = locale.errors.requiredField;
    }

    if (!formData.testerEmail.trim()) {
      newErrors.testerEmail = locale.errors.requiredField;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.testerEmail.trim())) {
        newErrors.testerEmail = locale.errors.invalidEmail;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.honeypot && formData.honeypot.trim().length > 0) {
      setSubmissionResult({
        success: true,
        message: lang === 'en' ? 'Registration processed successfully.' : 'Pendaftaran berhasil diproses.',
      });
      setIsSubmitted(true);
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    setServerError(null);

    try {
      const result = await registerTester({
        projectId: project.id,
        projectName: project.name,
        testerName: formData.testerName.trim(),
        testerEmail: formData.testerEmail.trim(),
        appVersion: project.version,
        honeypot: formData.honeypot,
      });

      if (result.success) {
        setSubmissionResult(result);
        setIsSubmitted(true);
      } else {
        setServerError(
          result.message ||
            (lang === 'en'
              ? 'Failed to process registration. Please try again.'
              : 'Gagal memproses pendaftaran. Silakan coba kembali.')
        );
      }
    } catch {
      setServerError(
        lang === 'en'
          ? 'A network issue occurred while contacting the registration server.'
          : 'Terjadi kendala jaringan saat menghubungi server pendaftaran.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDuplicate = submissionResult?.isDuplicate ?? false;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="portfolio-dialog w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)] p-0 shadow-2xl text-[var(--text-body)]"
    >
      <div className="relative p-6 sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] transition-colors focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] cursor-pointer"
          aria-label={lang === 'en' ? 'Close registration dialog' : 'Tutup jendela pendaftaran'}
        >
          <X className="w-5 h-5" />
        </button>

        {!isSubmitted ? (
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2 pr-8">
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                  {project.name}
                </span>
              </div>
              <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] text-[11px] font-semibold text-[var(--text-body)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-ready-dot)]" />
                <span>{locale.registrationModal.unlimitedQuotaBadge}</span>
              </div>
            </div>

            <h2 id="modal-title" className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-heading-primary)] mb-2">
              {locale.registrationModal.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
              {locale.registrationModal.subtitle}
            </p>

            {/* Error Banner jika request gagal */}
            {serverError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 flex items-start gap-2.5 text-xs text-rose-600 dark:text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold">{locale.registrationModal.systemNoticeTitle}</div>
                  <div className="leading-relaxed">{serverError}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="hp_field">Website Confirm</label>
                <input
                  id="hp_field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.honeypot}
                  onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
                />
              </div>

              {/* Tester Name */}
              <div>
                <label htmlFor="testerName" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                  {locale.registrationModal.nameLabel} <span className="text-[var(--accent-text)]">*</span>
                </label>
                <input
                  id="testerName"
                  type="text"
                  value={formData.testerName}
                  onChange={(e) => {
                    setFormData({ ...formData, testerName: e.target.value });
                    if (errors.testerName) setErrors({ ...errors, testerName: undefined });
                    if (serverError) setServerError(null);
                  }}
                  placeholder={locale.registrationModal.namePlaceholder}
                  className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] transition-colors focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] ${
                    errors.testerName ? 'border-rose-500' : 'border-[var(--border-default)] focus:border-[var(--accent)]'
                  }`}
                  required
                />
                {errors.testerName && (
                  <p className="mt-1 text-xs text-rose-500">{errors.testerName}</p>
                )}
              </div>

              {/* Tester Email */}
              <div>
                <label htmlFor="testerEmail" className="block text-xs font-medium text-[var(--text-heading-secondary)] mb-1.5">
                  {locale.registrationModal.emailLabel} <span className="text-[var(--accent-text)]">*</span>
                </label>
                <input
                  id="testerEmail"
                  type="email"
                  value={formData.testerEmail}
                  onChange={(e) => {
                    setFormData({ ...formData, testerEmail: e.target.value });
                    if (errors.testerEmail) setErrors({ ...errors, testerEmail: undefined });
                    if (serverError) setServerError(null);
                  }}
                  placeholder={locale.registrationModal.emailPlaceholder}
                  className={`w-full rounded-xl bg-[var(--bg-surface)] border px-3.5 py-2.5 text-sm text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] transition-colors focus:outline-hidden focus:ring-2 focus:ring-[var(--accent)] ${
                    errors.testerEmail ? 'border-rose-500' : 'border-[var(--border-default)] focus:border-[var(--accent)]'
                  }`}
                  required
                />
                {errors.testerEmail && (
                  <p className="mt-1 text-xs text-rose-500">{errors.testerEmail}</p>
                )}
                <p className="mt-1.5 text-[11px] text-[var(--text-metadata)]">
                  {locale.registrationModal.emailHelper}
                </p>
              </div>

              {/* Requirement reminder */}
              <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3 flex gap-2.5 items-start text-xs text-[var(--text-body)] leading-relaxed">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-text)]" />
                <span>
                  {locale.registrationModal.playPolicyReminder}
                </span>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[var(--border-default)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-heading-primary)] transition-colors cursor-pointer"
                >
                  {locale.registrationModal.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? locale.registrationModal.submittingBtn : locale.registrationModal.submitBtn}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="py-4">
            {isDuplicate ? (
              <div className="w-12 h-12 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-text)] flex items-center justify-center mb-4">
                <Info className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-[var(--status-ready-bg)] border border-[var(--status-ready-border)] text-[var(--status-ready-text)] flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            )}

            <h2 id="modal-title" className="text-xl font-bold text-[var(--text-heading-primary)] mb-2">
              {isDuplicate ? locale.registrationModal.duplicateTitle : locale.registrationModal.successTitle}
            </h2>
            <p className="text-sm text-[var(--text-body)] mb-6 leading-relaxed">
              {submissionResult?.message || locale.registrationModal.successDesc}
            </p>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 mb-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-heading-secondary)] mb-3">
                {locale.registrationModal.nextStepsTitle}
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                {locale.registrationModal.nextSteps.map((step, idx) => (
                  <li key={idx} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--text-heading-primary)] text-[var(--bg-main)] hover:opacity-90 text-sm font-semibold transition-opacity cursor-pointer"
              >
                {locale.registrationModal.closeBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
