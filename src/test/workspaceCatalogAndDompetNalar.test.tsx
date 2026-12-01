import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import projectsJson from '../data/projects.json';
import { developerProfile, developerProfileEn } from '../data/developer';
import {
  STUDIO_SCREENSHOT_HIGHLIGHTS,
  STUDIO_SCREENSHOT_HIGHLIGHTS_EN,
} from '../data/showcaseCatalog';
import {
  WORKSPACE_PROJECTS_ID,
  WORKSPACE_PROJECTS_EN,
} from '../data/workspaceCatalog';
import { fetchPublishedProjects, resetProjectsCache } from '../services/projectService';
import { STAGE3_REPOSITORY_MAP } from '../services/githubWebhookService';
import { LanguageProvider } from '../context/LanguageContext';
import { ProjectsPage } from '../pages/ProjectsPage';
import { ProjectDetailPage } from '../pages/ProjectDetailPage';

describe('Full Workspace Catalog (20 Projects), DompetNalar Play Store Link & Zero FinSmart Copy', () => {
  beforeEach(() => {
    resetProjectsCache();
    window.localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (String(url).includes('/api/projects')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: (projectsJson as Record<string, unknown>[]).map((p) => ({
              ...p,
              publishState: 'PUBLISHED',
            })),
            source: 'cms-live',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('Not Found', { status: 404 });
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetProjectsCache();
    window.localStorage.clear();
  });

  it('keeps 6 canonical projects in projects.json and attaches DompetNalar RELEASED status & live Play Store URL', () => {
    expect(projectsJson).toHaveLength(6);
    const dompet = projectsJson.find((p) => p.slug === 'dompetnalar');
    expect(dompet).toBeDefined();
    expect(dompet?.status).toBe('RELEASED');
    expect(dompet?.playStoreUrl).toBe(
      'https://play.google.com/store/apps/details?id=com.aistudio.finsmart.kptxvw'
    );
    expect(dompet?.version).toBe('1.0.17');
    expect(dompet?.screenshots.every((s) => !s.toLowerCase().includes('finsmart'))).toBe(true);
  });

  it('maintains bilingual parity for all 14 workspace projects', () => {
    expect(WORKSPACE_PROJECTS_ID).toHaveLength(14);
    expect(WORKSPACE_PROJECTS_EN).toHaveLength(14);
    expect(WORKSPACE_PROJECTS_ID.map((p) => p.id)).toEqual(
      WORKSPACE_PROJECTS_EN.map((p) => p.id)
    );
  });

  it('removes all visible FinSmart wording from developer bio, showcase, and workspace catalog', () => {
    expect(developerProfile.bio.toLowerCase()).not.toContain('finsmart');
    expect(developerProfileEn.bio.toLowerCase()).not.toContain('finsmart');

    for (const item of [...STUDIO_SCREENSHOT_HIGHLIGHTS, ...STUDIO_SCREENSHOT_HIGHLIGHTS_EN]) {
      expect(item.id.toLowerCase()).not.toContain('finsmart');
      expect(item.title.toLowerCase()).not.toContain('finsmart');
      expect(item.image.toLowerCase()).not.toContain('finsmart');
    }

    for (const ws of [...WORKSPACE_PROJECTS_ID, ...WORKSPACE_PROJECTS_EN]) {
      expect(ws.name.toLowerCase()).not.toContain('finsmart');
      expect(ws.summary.toLowerCase()).not.toContain('finsmart');
    }
  });

  it('renders both 6 core projects and 14 workspace projects in ProjectsPage with live search', () => {
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/projects']}>
          <ProjectsPage />
        </MemoryRouter>
      </LanguageProvider>
    );

    expect(screen.getByTestId('workspace-catalog-section')).toBeInTheDocument();
    expect(screen.getByText('DompetNalar')).toBeInTheDocument();
    expect(screen.getByText('Ironhearth: Forge & Hunt')).toBeInTheDocument();
    expect(screen.getByText('Printer Sharing Doctor V2')).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'Printer Sharing' } });
    expect(screen.getByText('Printer Sharing Doctor V2')).toBeInTheDocument();
    expect(screen.queryByText('DompetNalar')).not.toBeInTheDocument();
  });

  it('renders DompetNalar Google Play Store button on ProjectDetailPage', async () => {
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/projects/dompetnalar']}>
          <Routes>
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>
    );

    const playLinks = await screen.findAllByRole('link', { name: /google play/i });
    expect(playLinks.length).toBeGreaterThanOrEqual(1);
    expect(
      playLinks.some(
        (el) =>
          el.getAttribute('href') ===
          'https://play.google.com/store/apps/details?id=com.aistudio.finsmart.kptxvw'
      )
    ).toBe(true);
  });

  it('uses clean DompetNalar canonicalName without leftover visible FinSmart wording', () => {
    expect(STAGE3_REPOSITORY_MAP['dompetnalar'].canonicalName).toBe('DompetNalar');
    expect(STAGE3_REPOSITORY_MAP['dompetnalar'].canonicalName.toLowerCase()).not.toContain('finsmart');
  });

  it('enriches legacy pre-release CMS DompetNalar record to RELEASED + live Google Play URL', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: (projectsJson as Record<string, unknown>[]).map((p) =>
            p.slug === 'dompetnalar'
              ? {
                  ...p,
                  status: 'READY_FOR_RELEASE',
                  playStoreUrl: '',
                  screenshots: [],
                  version: '',
                  publishState: 'PUBLISHED',
                }
              : { ...p, publishState: 'PUBLISHED' }
          ),
          source: 'cms-live',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await fetchPublishedProjects();
    expect(res.isUnavailable).toBe(false);
    const dompet = res.projects.find((p) => p.slug === 'dompetnalar');
    expect(dompet?.status).toBe('RELEASED');
    expect(dompet?.playStoreUrl).toBe(
      'https://play.google.com/store/apps/details?id=com.aistudio.finsmart.kptxvw'
    );
    expect(dompet?.screenshots.length).toBeGreaterThanOrEqual(2);
    expect(dompet?.version).toBe('1.0.17');
  });
});
