import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shield, ArrowLeft, Calendar, Mail, FileText, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { fetchPublicCompliance } from '../services/cmsComplianceService';
import { PrivacyPolicyData } from '../types/compliance';
import { useLanguage } from '../context/LanguageContext';
import { SakugaButton } from '../components/SakugaButton';

export const PrivacyPolicyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(
    slug ? null : isEn ? 'Project parameter was not found.' : 'Parameter proyek tidak ditemukan.'
  );
  const [projectName, setProjectName] = useState<string>('');
  const [privacyPolicy, setPrivacyPolicy] = useState<PrivacyPolicyData | null>(null);

  useEffect(() => {
    if (!slug) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchPublicCompliance(slug)
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.privacyPolicy) {
          setProjectName(res.project?.name || slug);
          setPrivacyPolicy(res.privacyPolicy);
          document.title = isEn
            ? `Privacy Policy — ${res.project?.name || slug} | SleepyKoala Studio`
            : `Kebijakan Privasi — ${res.project?.name || slug} | SleepyKoala Studio`;
        } else {
          setError(
            res.message ||
              (isEn
                ? 'The privacy policy for this project has not been published yet.'
                : 'Kebijakan privasi proyek ini belum dipublikasikan.')
          );
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || (isEn ? 'Failed to load privacy policy.' : 'Gagal memuat dokumen privasi.'));
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug, isEn]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-body)] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)] font-mono text-sm">
            {isEn ? 'Loading Privacy Policy...' : 'Memuat Kebijakan Privasi...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !privacyPolicy) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-body)] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] p-8 text-center shadow-xl">
          <div className="w-16 h-16 bg-[var(--accent-soft)] text-[var(--accent-text)] rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">
            {isEn ? 'Privacy Policy Unavailable' : 'Kebijakan Privasi Belum Tersedia'}
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
            {error ||
              (isEn
                ? 'The privacy policy document for this project is currently under internal review or has not been published.'
                : 'Dokumen privasi untuk proyek ini sedang dalam peninjauan internal atau belum dipublikasikan.')}
          </p>
          <div className="space-y-3">
            <SakugaButton to={`/projects/${slug}`} variant="primary" size="sm" className="w-full">
              <ArrowLeft className="w-4 h-4" />
              <span>{isEn ? 'Back to Project Details' : 'Kembali ke Detail Proyek'}</span>
            </SakugaButton>
            <SakugaButton to="/projects" variant="secondary" size="sm" className="w-full">
              {isEn ? 'View All Projects' : 'Lihat Semua Proyek'}
            </SakugaButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-body)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            to={`/projects/${slug}`}
            className="inline-flex items-center text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isEn ? `Back to ${projectName} Details` : `Kembali ke Detail ${projectName}`}
          </Link>

          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--accent-text)] rounded-xl border border-[var(--accent-border)]">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-text)] bg-[var(--accent-soft)] px-2.5 py-1 rounded-md border border-[var(--accent-border)]">
                Google Play Compliance
              </span>
              <h1 className="text-3xl font-extrabold text-[var(--text-heading-primary)] mt-1">
                {isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}
              </h1>
            </div>
          </div>
          <p className="text-[var(--text-secondary)] text-base">
            {isEn ? (
              <>
                Official data management and player protection document for{' '}
                <span className="text-[var(--accent-text)] font-semibold">{projectName}</span>.
              </>
            ) : (
              <>
                Dokumen resmi pengelolaan dan perlindungan data pemain untuk game/aplikasi{' '}
                <span className="text-[var(--accent-text)] font-semibold">{projectName}</span>.
              </>
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-4">
            <span className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              {isEn ? 'Effective:' : 'Efektif:'} {privacyPolicy.effectiveDate || '2026-11-02'}
            </span>
            <span className="flex items-center">
              <Info className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              {isEn ? 'Version:' : 'Versi:'} {privacyPolicy.version || 1}.0
            </span>
            <span className="flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              {isEn ? 'Contact:' : 'Kontak:'} {privacyPolicy.contactEmail}
            </span>
            <span className="inline-flex items-center text-[var(--status-ready-text)] bg-[var(--status-ready-bg)] px-2 py-0.5 rounded border border-[var(--status-ready-border)]">
              <CheckCircle className="w-3 h-3 mr-1" />
              {isEn ? 'Verified & Active' : 'Terverifikasi & Aktif'}
            </span>
          </div>
        </div>

        {privacyPolicy.summary && (
          <div className="mb-8 p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-heading-secondary)] mb-2 flex items-center">
              <FileText className="w-4 h-4 mr-2 text-[var(--accent-text)]" />
              {isEn ? 'Executive Summary' : 'Ringkasan Utama'}
            </h2>
            <p className="text-[var(--text-body)] text-sm leading-relaxed">{privacyPolicy.summary}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3">
              {isEn ? 'Data Processed' : 'Data yang Diproses'}
            </h3>
            {Array.isArray(privacyPolicy.dataCollected) && privacyPolicy.dataCollected.length > 0 ? (
              <ul className="space-y-2 text-xs text-[var(--text-body)]">
                {privacyPolicy.dataCollected.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 mr-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {isEn ? 'No personal data is collected.' : 'Tidak ada data pribadi yang dikumpulkan.'}
              </p>
            )}
          </div>

          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3">
              {isEn ? 'Third-Party Services' : 'Layanan Pihak Ketiga'}
            </h3>
            {Array.isArray(privacyPolicy.thirdPartyServices) && privacyPolicy.thirdPartyServices.length > 0 ? (
              <ul className="space-y-2 text-xs text-[var(--text-body)]">
                {privacyPolicy.thirdPartyServices.map((service, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 mr-2 flex-shrink-0" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {isEn
                  ? 'No non-Google third-party tracking SDKs are used.'
                  : 'Tidak menggunakan SDK pelacakan pihak ketiga non-Google.'}
              </p>
            )}
          </div>
        </div>

        <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8 max-w-none mb-8">
          <div className="whitespace-pre-wrap font-sans text-sm sm:text-base leading-relaxed text-[var(--text-body)]">
            {privacyPolicy.content}
          </div>
        </div>

        <div className="p-6 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-heading-primary)]">
              {isEn ? 'Need to Delete Your Account or Game Data?' : 'Ingin Menghapus Akun atau Data Game?'}
            </h4>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {isEn
                ? 'Read the step-by-step data deletion guide and your privacy rights.'
                : 'Pelajari panduan langkah demi langkah penghapusan data dan hak privasi Anda.'}
            </p>
          </div>
          <SakugaButton to={`/projects/${slug}/delete-account`} variant="secondary" size="xs" className="flex-shrink-0">
            {isEn ? 'Account Deletion Page →' : 'Halaman Hapus Akun →'}
          </SakugaButton>
        </div>
      </div>
    </div>
  );
};
export default PrivacyPolicyPage;
