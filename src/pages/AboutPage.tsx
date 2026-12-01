import React from 'react';
import {
  Terminal,
  MessageSquare,
  Zap,
  ShieldCheck,
  Cpu,
  Layers,
  HeartHandshake,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Download,
  Mail,
  MapPin,
  Languages,
} from 'lucide-react';
import { getLocalizedDeveloperProfile } from '../data/developer';
import { getLocalizedShowcaseCatalog } from '../data/showcaseCatalog';
import { SakugaButton } from '../components/SakugaButton';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../services/cmsSettingsService';
import { useLanguage } from '../context/LanguageContext';

export const AboutPage: React.FC = () => {
  const { lang, locale } = useLanguage();
  const profile = getLocalizedDeveloperProfile(lang);
  const { releasedGames, youtubeChannels } = getLocalizedShowcaseCatalog(lang);

  usePageMeta({
    title: locale.meta.aboutTitle,
    description: locale.meta.aboutDesc,
    canonicalPath: '/about',
  });

  const { settings } = useSiteSettings();
  const role = profile.role;
  const bio = profile.bio;
  const contactNote = lang === 'en' ? profile.contactNote : (settings.about?.contactNote || profile.contactNote);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Profile & Photo Header (CV Header) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
          <div className="shrink-0">
            <img
              src={profile.photoUrl}
              alt={locale.about.photoAlt}
              className="w-28 h-36 sm:w-32 sm:h-40 rounded-xl object-cover border border-[var(--border-default)] bg-[var(--bg-surface)]"
            />
          </div>

          <div className="flex-1 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-mono text-[var(--accent-text)]">
              <Terminal className="w-3.5 h-3.5" />
              <span>{locale.about.cvBadge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text-heading-primary)] tracking-tight">
              {profile.name}
            </h1>
            <p className="text-sm sm:text-base font-medium text-[var(--text-secondary)]">{role}</p>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                {profile.publicEmail}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                {profile.englishLevel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <SakugaButton
                href="/assets/cv/Alaric_Yusaful_Ilmi_CV_2026_EN.pdf"
                target="_blank"
                variant="primary"
              >
                <Download className="w-4 h-4" />
                <span>{locale.about.downloadCvEn}</span>
              </SakugaButton>
              <SakugaButton
                href="/assets/cv/Alaric_Yusaful_Ilmi_CV_2026_ID.pdf"
                target="_blank"
                variant="secondary"
              >
                <Download className="w-4 h-4" />
                <span>{locale.about.downloadCvId}</span>
              </SakugaButton>
            </div>
          </div>
        </div>
      </section>

      {/* Ringkasan Profesional */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-heading-primary)]">
          {lang === 'en' ? 'Professional Summary' : 'Ringkasan Profesional'}
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-body)] leading-relaxed">{bio}</p>
      </section>

      {/* Pengalaman Kerja (CV Experience) */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Briefcase className="w-5 h-5 text-[var(--accent-text)]" />
          <h2 className="text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight">
            {locale.about.experienceTitle}
          </h2>
        </div>
        <div className="space-y-4">
          {profile.experience.map((job) => (
            <div
              key={job.company}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <div>
                  <h3 className="text-base font-bold text-[var(--text-heading-primary)]">{job.company}</h3>
                  <p className="text-sm text-[var(--accent-text)] font-medium">{job.role}</p>
                </div>
                <div className="text-xs font-mono text-[var(--text-secondary)] sm:text-right">
                  <div>{job.period}</div>
                  <div>{job.location}</div>
                </div>
              </div>
              <ul className="space-y-1.5 text-sm text-[var(--text-body)]">
                {job.highlights.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Stack Section */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-[var(--accent-text)]" />
          <h2 className="text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight">
            {locale.about.techStackTitle}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {profile.techStack.map((group, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-3"
            >
              <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)]">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-body)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Philosophy & Core Interests */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Zap className="w-5 h-5 text-[var(--accent-text)]" />
            <h2 className="text-xl font-bold text-[var(--text-heading-primary)]">{locale.about.philosophyTitle}</h2>
          </div>
          <div className="space-y-3">
            {profile.philosophy.map((item, idx) => {
              const [title, desc] = item.split(': ');
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-1"
                >
                  <div className="text-sm font-semibold text-[var(--text-heading-primary)]">{title}</div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-[var(--accent-text)]" />
            <h2 className="text-xl font-bold text-[var(--text-heading-primary)]">
              {locale.about.educationTitle} &amp; {locale.about.interestsTitle}
            </h2>
          </div>
          <div className="space-y-3">
            {profile.education.map((edu) => (
              <div
                key={edu.institution}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-1"
              >
                <div className="text-sm font-semibold text-[var(--text-heading-primary)]">{edu.institution}</div>
                <div className="text-xs text-[var(--accent-text)]">{edu.program}</div>
                <div className="text-xs font-mono text-[var(--text-secondary)]">{edu.status}</div>
              </div>
            ))}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                <Layers className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span>{locale.about.interestsTitle}</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-body)]">
                {profile.coreInterests.map((interest, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                    <span>{interest}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & External Channels Section */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-[var(--text-heading-primary)]">
          <HeartHandshake className="w-5 h-5 text-[var(--accent-text)]" />
          <h2 className="text-xl font-bold text-[var(--text-heading-primary)] tracking-tight">{locale.about.contactTitle}</h2>
        </div>
        <p className="text-sm text-[var(--text-body)] max-w-2xl leading-relaxed">{contactNote}</p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <SakugaButton to="/projects" variant="primary">
            <MessageSquare className="w-4 h-4" />
            <span>{locale.about.contactBtn}</span>
          </SakugaButton>
          {releasedGames.map((game) => (
            <SakugaButton key={game.id} href={game.playUrl} target="_blank" variant="secondary">
              <span>Roblox: {game.name}</span>
            </SakugaButton>
          ))}
          {youtubeChannels.map((ch) => (
            <SakugaButton key={ch.id} href={ch.url} target="_blank" variant="secondary">
              <span>YouTube {ch.handle}</span>
            </SakugaButton>
          ))}
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-body)]">
            <ShieldCheck className="w-4 h-4 text-[var(--accent-text)]" />
            <span>{lang === 'en' ? 'Privacy-First • Zero Tracking' : 'Terverifikasi Tanpa Pelacakan Invasif'}</span>
          </div>
        </div>
      </section>
    </div>
  );
};
