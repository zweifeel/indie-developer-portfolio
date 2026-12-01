import React, { useState } from 'react';
import { Gamepad2, AppWindow, Image as ImageIcon } from 'lucide-react';
import type { ProjectCategory } from '../types/project';

interface ProjectIconProps {
  src: string;
  alt: string;
  name: string;
  category: ProjectCategory;
  className?: string;
}

export const ProjectIcon: React.FC<ProjectIconProps> = ({
  src,
  alt,
  name,
  category,
  className = 'w-12 h-12',
}) => {
  const [prevSrc, setPrevSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setHasError(false);
  }

  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (hasError || !src) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-heading-secondary)] font-semibold text-sm select-none shadow-xs ${className}`}
        aria-label={alt}
      >
        {initials || (category === 'GAME' ? <Gamepad2 className="w-5 h-5 text-[var(--text-secondary)]" /> : <AppWindow className="w-5 h-5 text-[var(--text-secondary)]" />)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`rounded-xl object-cover border border-[var(--border-subtle)] shadow-xs ${className}`}
    />
  );
};

interface ScreenshotImageProps {
  src: string;
  alt: string;
  index: number;
}

export const ScreenshotImage: React.FC<ScreenshotImageProps> = ({ src, alt, index }) => {
  const [prevSrc, setPrevSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  if (prevSrc !== src) {
    setPrevSrc(src);
    setHasError(false);
  }

  if (hasError || !src) {
    return (
      <div className="aspect-16/9 w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-6 text-[var(--text-secondary)] text-center select-none shadow-xs">
        <ImageIcon className="w-7 h-7 mb-2 text-[var(--text-metadata)]" aria-hidden="true" />
        <span className="text-xs font-mono text-[var(--text-body)]">Pratinjau Layar #{index + 1}</span>
        <span className="text-[11px] text-[var(--text-metadata)] mt-1">Pratinjau Belum Tersedia</span>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] aspect-16/9 flex items-center justify-center">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
      />
    </div>
  );
};
