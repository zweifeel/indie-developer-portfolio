import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trash2, ArrowLeft, Clock, Mail, ShieldAlert, CheckCircle, AlertCircle, HelpCircle } from 'lucide-react';
import { fetchPublicCompliance } from '../services/cmsComplianceService';
import { DeleteAccountData } from '../types/compliance';
import { useLanguage } from '../context/LanguageContext';
import { SakugaButton } from '../components/SakugaButton';

export const DeleteAccountPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(
    slug ? null : isEn ? 'Project parameter was not found.' : 'Parameter proyek tidak ditemukan.'
  );
  const [projectName, setProjectName] = useState<string>('');
  const [deleteAccount, setDeleteAccount] = useState<DeleteAccountData | null>(null);

  useEffect(() => {
    if (!slug) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchPublicCompliance(slug)
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.deleteAccount) {
          setProjectName(res.project?.name || slug);
          setDeleteAccount(res.deleteAccount);
          document.title = isEn
            ? `Delete Account & Data — ${res.project?.name || slug} | SleepyKoala Studio`
            : `Hapus Akun & Data — ${res.project?.name || slug} | SleepyKoala Studio`;
        } else {
          setError(
            res.message ||
              (isEn
                ? 'The account deletion guide for this project has not been published yet.'
                : 'Panduan penghapusan akun untuk proyek ini belum dipublikasikan.')
          );
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.message ||
            (isEn ? 'Failed to load compliance information.' : 'Gagal memuat informasi kepatuhan.')
        );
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
            {isEn ? 'Loading Account Deletion Guide...' : 'Memuat Panduan Penghapusan Akun...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !deleteAccount) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-body)] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] p-8 text-center shadow-xl">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-heading-primary)] mb-2">
            {isEn ? 'Page Not Available Yet' : 'Halaman Belum Tersedia'}
          </h1>
          <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
            {error ||
              (isEn
                ? 'The account deletion guide for this project is currently being prepared.'
                : 'Panduan penghapusan akun untuk proyek ini sedang disiapkan.')}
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

  const mailtoSubject = encodeURIComponent(
    isEn
      ? `[DELETE ACCOUNT] Data Deletion Request - ${projectName}`
      : `[HAPUS AKUN] Permintaan Penghapusan Data - ${projectName}`
  );
  const mailtoBody = encodeURIComponent(
    isEn
      ? `Hello SleepyKoala Studio Team,\n\nI would like to request the permanent deletion of all account and gameplay data associated with ${projectName}.\n\nAccount details:\n- User / Account ID (if applicable):\n- Google Play Email Address:\n- Approximate Last Play Date:\n\nPlease confirm once the deletion has been completed.\n\nThank you.`
      : `Halo Tim SleepyKoala Studio,\n\nSaya ingin mengajukan permohonan penghapusan seluruh data akun dan progres permainan saya untuk game ${projectName}.\n\nBerikut informasi akun saya:\n- ID Pengguna / Akun (jika ada):\n- Alamat Email Google Play:\n- Tanggal/Waktu Perkiraan Terakhir Bermain:\n\nMohon konfirmasi setelah proses penghapusan selesai dilakukan.\n\nTerima kasih.`
  );
  const mailtoLink = `mailto:${deleteAccount.requestEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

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
              <Trash2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--accent-text)] bg-[var(--accent-soft)] px-2.5 py-1 rounded-md border border-[var(--accent-border)]">
                Play Console Compliance
              </span>
              <h1 className="text-3xl font-extrabold text-[var(--text-heading-primary)] mt-1">
                {isEn ? 'Delete Account & User Data' : 'Hapus Akun & Data Pengguna'}
              </h1>
            </div>
          </div>
          <p className="text-[var(--text-secondary)] text-base">
            {isEn ? (
              <>
                Official account and gameplay data deletion procedure for{' '}
                <span className="text-[var(--accent-text)] font-semibold">{projectName}</span>.
              </>
            ) : (
              <>
                Prosedur resmi pengajuan penghapusan akun dan data permainan untuk game/aplikasi{' '}
                <span className="text-[var(--accent-text)] font-semibold">{projectName}</span>.
              </>
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-4">
            <span className="flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              {isEn ? 'Estimated Turnaround:' : 'Estimasi Proses:'} {deleteAccount.turnaroundTime || (isEn ? '3-7 business days' : '3-7 hari kerja')}
            </span>
            <span className="flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1.5 text-[var(--text-metadata)]" />
              {isEn ? 'Request Email:' : 'Email Permintaan:'} {deleteAccount.requestEmail}
            </span>
            <span className="inline-flex items-center text-[var(--status-ready-text)] bg-[var(--status-ready-bg)] px-2 py-0.5 rounded border border-[var(--status-ready-border)]">
              <CheckCircle className="w-3 h-3 mr-1" />
              {isEn ? 'Verified Mechanism' : 'Mekanisme Terverifikasi'}
            </span>
          </div>
        </div>

        <div className="mb-8 p-5 bg-[var(--bg-card)] rounded-2xl border border-rose-500/40 text-[var(--text-body)] text-sm flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
          <div className="leading-relaxed">
            <strong className="text-[var(--text-heading-primary)] block mb-1">
              {isEn ? 'This action is permanent!' : 'Tindakan ini bersifat permanen!'}
            </strong>
            {isEn
              ? 'Deleting account data permanently removes all game progress, scores, local leaderboards, and stored records. Deleted data cannot be recovered by the developer.'
              : 'Menghapus data akun akan menghapus seluruh catatan kemajuan game, skor, leaderboard lokal, dan data tersimpan. Data yang telah dihapus tidak dapat dipulihkan kembali oleh pengembang.'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3 flex items-center">
              <Trash2 className="w-4 h-4 mr-2 text-rose-500" />
              {isEn ? 'Data Permanently Deleted' : 'Data yang Dihapus Permanen'}
            </h3>
            {Array.isArray(deleteAccount.dataDeletedList) && deleteAccount.dataDeletedList.length > 0 ? (
              <ul className="space-y-2 text-xs text-[var(--text-body)]">
                {deleteAccount.dataDeletedList.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 mr-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {isEn
                  ? 'All identifiable account records and cloud save data.'
                  : 'Semua data akun dan cloud save yang dapat diidentifikasi.'}
              </p>
            )}
          </div>

          <div className="p-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--text-heading-primary)] mb-3 flex items-center">
              <HelpCircle className="w-4 h-4 mr-2 text-[var(--accent-text)]" />
              {isEn ? 'Data Retained (If Any)' : 'Data yang Dipertahankan (Jika Ada)'}
            </h3>
            {Array.isArray(deleteAccount.dataRetainedList) && deleteAccount.dataRetainedList.length > 0 ? (
              <ul className="space-y-2 text-xs text-[var(--text-body)]">
                {deleteAccount.dataRetainedList.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 mr-2 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {isEn
                  ? 'No personal data is retained once deletion is complete.'
                  : 'Tidak ada data pribadi yang disimpan setelah proses selesai.'}
              </p>
            )}
            <p className="text-[11px] text-[var(--text-secondary)] mt-3 pt-3 border-t border-[var(--border-subtle)] leading-normal">
              {deleteAccount.retentionPolicy}
            </p>
          </div>
        </div>

        <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] p-6 sm:p-8 max-w-none mb-8">
          <div className="whitespace-pre-wrap font-sans text-sm sm:text-base leading-relaxed text-[var(--text-body)]">
            {deleteAccount.content}
          </div>
        </div>

        <div className="p-6 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-subtle)] text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-semibold text-[var(--text-heading-primary)]">
              {isEn ? 'Submit Deletion Request via Email' : 'Ajukan Permintaan Melalui Email'}
            </h4>
            <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-md">
              {isEn
                ? 'Send the pre-filled email template directly to the developer team to process your account deletion.'
                : 'Kirimkan format email yang telah disiapkan langsung ke tim pengembang untuk memproses penghapusan akun Anda.'}
            </p>
          </div>
          <SakugaButton href={mailtoLink} variant="primary" size="sm" className="flex-shrink-0">
            <Mail className="w-4 h-4" />
            <span>{isEn ? 'Open Deletion Email' : 'Buka Email Permintaan'}</span>
          </SakugaButton>
        </div>

        <div className="mt-8 text-center">
          <Link
            to={`/projects/${slug}/privacy`}
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition"
          >
            {isEn ? `View Full Privacy Policy for ${projectName} →` : `Lihat Kebijakan Privasi Lengkap ${projectName} →`}
          </Link>
        </div>
      </div>
    </div>
  );
};
export default DeleteAccountPage;
