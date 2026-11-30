import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ShieldCheck, Heart } from 'lucide-react';
import { developerProfile, getLocalizedDeveloperProfile } from '../data/developer';
import { useSiteSettings } from '../services/cmsSettingsService';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();
  const { lang, locale } = useLanguage();
  const bio = lang === 'en' ? getLocalizedDeveloperProfile('en').bio : (settings.footer?.bioSummary || developerProfile.bio);
  const copyright = lang === 'en' ? locale.footer.copyright : (settings.footer?.copyrightText || locale.footer.copyright);
  const studioName = settings.branding?.studioName || 'SLEEPYKOALA';
  const tagline = settings.branding?.tagline || 'INDIE GAME, APP & AI WORKFLOW STUDIO';

  return (
    <footer className="border-t border-[#272B35] bg-[#0F1115] text-[#9E9B95]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={settings.branding?.logoUrl || '/assets/branding/sleepykoala-logo.png'}
                alt={`${studioName} Logo`}
                className="h-11 w-auto object-contain"
                loading="lazy"
              />
              <div>
                <span className="font-bold tracking-tight text-[#F2F0EB] text-base block">
                  {studioName}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#D97757] block -mt-0.5">
                  {tagline}
                </span>
              </div>
            </div>
            <p className="text-sm text-[#9E9B95] leading-relaxed max-w-md">{bio}</p>
            {settings.footer?.showFeedbackLink !== false && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#181B21] border border-[#272B35] text-xs text-[#D6D3CD]">
                <MessageSquare className="w-3.5 h-3.5 text-[#D97757]" />
                <Link
                  to="/projects"
                  className="hover:text-[#D97757] transition-colors underline decoration-[#3A404E] underline-offset-4"
                >
                  {lang === 'en' ? 'Feedback & Bug Report Form' : 'Formulir Feedback & Pelaporan Bug'}
                </Link>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F2F0EB] mb-4">
              {lang === 'en' ? 'Page Navigation' : 'Navigasi Halaman'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#9E9B95] hover:text-[#F2F0EB] transition-colors">
                  {locale.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/projects" className="text-[#9E9B95] hover:text-[#F2F0EB] transition-colors">
                  {locale.nav.projects}
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#9E9B95] hover:text-[#F2F0EB] transition-colors">
                  {locale.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F2F0EB] mb-4">
              {lang === 'en' ? 'Cost Transparency' : 'Transparansi Biaya'}
            </h4>
            <div className="space-y-3 text-xs text-[#9E9B95]">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6B9E78] shrink-0 mt-0.5" />
                <span>
                  {lang === 'en'
                    ? 'Zero-Cost-First Architecture: No paid subscriptions or mandatory paid APIs.'
                    : 'Zero-Cost-First Architecture: Bebas biaya berlangganan & mandatori API berbayar.'}
                </span>
              </div>
              <p className="text-[11px] text-[#78756F] leading-normal">
                {lang === 'en'
                  ? 'Hosted on Cloudflare Pages Free, powered by Google Apps Script & Google Sheets.'
                  : 'Di-host di Cloudflare Pages Free, ditenagai Google Apps Script & Google Sheets.'}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#272B35] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78756F]">
          <div className="flex items-center gap-1.5">
            <span>{copyright}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>{locale.footer.builtWith}</span>
            <Heart className="w-3 h-3 text-[#D97757] fill-[#D97757]/30" />
            <span>{locale.footer.zeroCost}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
