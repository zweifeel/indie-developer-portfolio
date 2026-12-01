import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shield, ArrowLeft, Calendar, Mail, FileText, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { fetchPublicCompliance } from '../services/cmsComplianceService';
import { PrivacyPolicyData } from '../types/compliance';

export const PrivacyPolicyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(slug ? null : 'Parameter proyek tidak ditemukan.');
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
          document.title = `Kebijakan Privasi — ${res.project?.name || slug} | SleepyKoala Studio`;
        } else {
          setError(res.message || 'Kebijakan privasi proyek ini belum dipublikasikan.');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Gagal memuat dokumen privasi.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-body)] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)] font-mono text-sm">Memuat Kebijakan Privasi...</p>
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
          <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">Kebijakan Privasi Belum Tersedia</h1>
          <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
            {error || 'Dokumen privasi untuk proyek ini sedang dalam peninjauan internal atau belum dipublikasikan.'}
          </p>
          <div className="space-y-3">
            <Link
              to={`/projects/${slug}`}
              className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl font-medium transition text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Detail Proyek
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] text-[var(--text-body)] rounded-xl font-medium transition text-sm"
            >
              Lihat Semua Proyek
            </Link>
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
            Kembali ke Detail {projectName}
          </Link>

          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2.5 bg-[var(--accent-soft)] text-[var(--accent-text)] rounded-xl border border-[var(--accent-border)]">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-text)] bg-[var(--accent-soft)] px-2.5 py-1 rounded-md border border-[var(--accent-border)]">
                Google Play Compliance
              </span>
              <h1 className="text-3xl font-extrabold text-[var(--text-heading-primary)] mt-1">Kebijakan Privasi</h1>
            </div>
          </div>
          <p className="text-[var(--text-secondary)] text-base">
            Dokumen resmi pengelolaan dan perlindungan data pemain untuk game/aplikasi <span className="text-[var(--accent-text)] font-semibold">{projectName}</span>.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-4">
            <span className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              Efektif: {privacyPolicy.effectiveDate || '2026-11-02'}
            </span>
            <span className="flex items-center">
              <Info className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              Versi: {privacyPolicy.version || 1}.0
            </span>
            <span className="flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              Kontak: {privacyPolicy.contactEmail}
            </span>
            <span className="inline-flex items-center text-[var(--status-ready-text)] bg-[var(--status-ready-bg)] px-2 py-0.5 rounded border border-[var(--status-ready-border)]">
              <CheckCircle className="w-3 h-3 mr-1" />
              Terverifikasi & Aktif
            </span>
          </div>
        </div>

        {privacyPolicy.summary && (
          <div className="mb-8 p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-heading-secondary)] mb-2 flex items-center">
              <FileText className="w-4 h-4 mr-2 text-[var(--accent-text)]" />
              Ringkasan Utama
            </h2>
            <p className="text-[var(--text-body)] text-sm leading-relaxed">{privacyPolicy.summary}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3">Data yang Diproses</h3>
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
              <p className="text-xs text-[var(--text-secondary)]">Tidak ada data pribadi yang dikumpulkan.</p>
            )}
          </div>

          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3">Layanan Pihak Ketiga</h3>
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
              <p className="text-xs text-[var(--text-secondary)]">Tidak menggunakan SDK pelacakan pihak ketiga non-Google.</p>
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
            <h4 className="text-sm font-semibold text-[var(--text-heading-primary)]">Ingin Menghapus Akun atau Data Game?</h4>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Pelajari panduan langkah demi langkah penghapusan data dan hak privasi Anda.
            </p>
          </div>
          <Link
            to={`/projects/${slug}/delete-account`}
            className="px-4 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-default)] text-[var(--text-heading-primary)] rounded-xl text-xs font-semibold transition flex-shrink-0"
          >
            Halaman Hapus Akun &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
export default PrivacyPolicyPage;
