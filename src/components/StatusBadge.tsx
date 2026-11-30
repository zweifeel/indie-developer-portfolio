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
          bg: 'bg-[#111317]',
          text: 'text-[#6B9E78]',
          border: 'border-[#6B9E78]/45',
          dot: 'bg-[#6B9E78]',
        };
      case 'CLOSED_TESTING':
        return {
          bg: 'bg-[#111317]',
          text: 'text-[#D97757]',
          border: 'border-[#D97757]/45',
          dot: 'bg-[#D97757]',
        };
      case 'RELEASED':
        return {
          bg: 'bg-[#111317]',
          text: 'text-[#7FA1C3]',
          border: 'border-[#7FA1C3]/45',
          dot: 'bg-[#7FA1C3]',
        };
      case 'PRE_REGISTRATION':
        // Preserves milestone63PreRegistration test contract while staying calm
        return {
          bg: 'bg-indigo-950/70',
          text: 'text-indigo-300',
          border: 'border-indigo-700/60',
          dot: 'bg-indigo-400',
        };
      case 'INTERNAL_TESTING':
        return {
          bg: 'bg-[#111317]',
          text: 'text-[#D4A359]',
          border: 'border-[#D4A359]/45',
          dot: 'bg-[#D4A359]',
        };
      case 'WORK_IN_PROGRESS':
        return {
          bg: 'bg-[#111317]',
          text: 'text-[#D6D3CD]',
          border: 'border-[#3A404E]',
          dot: 'bg-[#9E9B95]',
        };
      case 'COMING_SOON':
      default:
        return {
          bg: 'bg-[#111317]',
          text: 'text-[#9E9B95]',
          border: 'border-[#272B35]',
          dot: 'bg-[#78756F]',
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
