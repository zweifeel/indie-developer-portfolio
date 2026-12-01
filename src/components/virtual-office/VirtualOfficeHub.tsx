/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VIRTUAL OFFICE HUB (LAPIS 3)
 *
 * Official 3D Low-Poly Virtual Office Stage (Three.js WebGL):
 * - Authentic Blender 5.2.2 LTS + KayKit CC0 Low-Poly 3D Office Environment
 * - Unified Ground Slab with 6 Thematic Project Workspaces
 * - Smooth Interactive Drag-Pan & Cursor-Directed Zoom
 * - 360° Orbit, Chat Bubbles, and Visitor Commands
 * ============================================================================
 */

import React from 'react';
import { Building2, Box } from 'lucide-react';
import type { Project } from '../../types/project';
import type { VirtualHQConfig } from '../../types/virtualOffice';
import { VIRTUAL_OFFICE_SIMULATION_LABEL } from '../../types/virtualOffice';
import { ThreeCampusCanvas } from './ThreeCampusCanvas';
import { useLanguage } from '../../context/LanguageContext';

export interface VirtualOfficeHubProps {
  projects: readonly Project[] | Project[];
  hqConfig: VirtualHQConfig;
  className?: string;
}

export const VirtualOfficeHub: React.FC<VirtualOfficeHubProps> = ({
  projects,
  hqConfig,
  className = '',
}) => {
  const { lang } = useLanguage();
  return (
    <section
      className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 ${className}`}
      data-testid="virtual-office-hub"
    >
      {/* 1. Studio Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] font-mono font-medium text-[var(--accent-text)] mb-3">
            <span>{VIRTUAL_OFFICE_SIMULATION_LABEL}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading-primary)] flex items-center gap-3">
            <Building2 className="w-7 h-7 text-[var(--accent-text)] shrink-0" />
            <span>{lang === 'en' ? '3D Virtual Campus — SleepyKoala Studio HQ' : 'Kampus Virtual 3D — SleepyKoala Virtual HQ'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-body)] mt-2 leading-relaxed">
            {lang === 'en'
              ? 'An interactive 3D WebGL office campus powered by custom Blender models. Freely orbit 360°, drag-pan, zoom, and inspect project crew rooms.'
              : 'Satu kampus kantor virtual terpadu 3D WebGL dengan karakter pekerja & furnitur orisinil Blender. Jelajahi bebas (drag-pan, orbit 360°, zoom kursor, dan konsol perintah interaktif).'}
          </p>
        </div>

        {/* 2. Official 3D Badge */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-heading-primary)] self-stretch md:self-auto shrink-0 justify-center">
          <Box className="w-4 h-4 text-[var(--accent-text)]" />
          <span className="text-xs font-mono font-bold">3D Blender + WebGL</span>
          <span className="text-[10px] uppercase px-2 py-0.5 rounded-md bg-[var(--accent)] text-white font-bold">
            LIVE
          </span>
        </div>
      </div>

      {/* 3. Main Stage Presentation (Three.js 3D Campus) */}
      <div className="transition-opacity duration-300">
        <ThreeCampusCanvas
          projects={projects}
          initialFocusedSlug={hqConfig.activeRoomId || null}
        />
      </div>
    </section>
  );
};
