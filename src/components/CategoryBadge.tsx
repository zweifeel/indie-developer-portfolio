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
    <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium border border-[#272B35] bg-[#111317] text-[#D6D3CD]">
      {showIcon &&
        (isGame ? (
          <Gamepad2 className="h-3.5 w-3.5 text-[#D97757]" aria-hidden="true" />
        ) : (
          <AppWindow className="h-3.5 w-3.5 text-[#7FA1C3]" aria-hidden="true" />
        ))}
      <span>{locale.categoryLabels[category] || category}</span>
    </span>
  );
};
