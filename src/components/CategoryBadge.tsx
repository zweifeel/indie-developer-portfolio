import React from 'react';
import { Gamepad2, AppWindow } from 'lucide-react';
import type { ProjectCategory } from '../types/project';
import { useLanguage } from '../context/LanguageContext';

interface CategoryBadgeProps {
  category: ProjectCategory;
  showIcon?: boolean;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, showIcon = true }) => {
  const { locale } = useLanguage();
  const isGame = category === 'GAME';

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]">
      {showIcon &&
        (isGame ? (
          <Gamepad2 className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
        ) : (
          <AppWindow className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
        ))}
      <span>{locale.categoryLabels[category] || category}</span>
    </span>
  );
};
