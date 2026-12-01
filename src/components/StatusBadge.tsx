import React from 'react';
import type { ProjectStatus } from '../types/project';
import { useLanguage } from '../context/LanguageContext';

interface StatusBadgeProps {
  status: ProjectStatus;
  showDot?: boolean;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, showDot = true, size = 'md' }) => {
  const { locale } = useLanguage();

  const getStatusStyles = (status: ProjectStatus) => {
    switch (status) {
      case 'READY_FOR_RELEASE':
        return {
          bg: 'bg-[var(--status-ready-bg)]',
          text: 'text-[var(--status-ready-text)]',
          border: 'border-[var(--status-ready-border)]',
          dot: 'bg-[var(--status-ready-dot)]',
        };
      case 'CLOSED_TESTING':
        return {
          bg: 'bg-[var(--accent-soft)]',
          text: 'text-[var(--accent-text)]',
          border: 'border-[var(--accent-border)]',
          dot: 'bg-[var(--accent)]',
        };
      case 'RELEASED':
        return {
          bg: 'bg-[var(--bg-surface)]',
          text: 'text-[var(--text-heading-primary)]',
          border: 'border-[var(--border-default)]',
          dot: 'bg-[var(--accent)]',
        };
      case 'PRE_REGISTRATION':
        // Preserves milestone63PreRegistration test contract
        return {
          bg: 'bg-indigo-950/70',
          text: 'text-indigo-300',
          border: 'border-indigo-700/60',
          dot: 'bg-indigo-400',
        };
      case 'INTERNAL_TESTING':
      case 'WORK_IN_PROGRESS':
        return {
          bg: 'bg-[var(--bg-surface)]',
          text: 'text-[var(--text-body)]',
          border: 'border-[var(--border-default)]',
          dot: 'bg-[var(--text-secondary)]',
        };
      case 'COMING_SOON':
      default:
        return {
          bg: 'bg-[var(--bg-surface)]',
          text: 'text-[var(--text-metadata)]',
          border: 'border-[var(--border-subtle)]',
          dot: 'bg-[var(--text-metadata)]',
        };
    }
  };

  const style = getStatusStyles(status);
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border ${style.bg} ${style.text} ${style.border} ${sizeClasses} tracking-wide`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />}
      <span>{locale.statusLabels[status] || status}</span>
    </span>
  );
};
