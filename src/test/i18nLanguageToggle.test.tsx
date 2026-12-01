import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { HomePage } from '../pages/HomePage';
import { AboutPage } from '../pages/AboutPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { resetProjectsCache } from '../services/projectService';
import rawProjects from '../data/projects.json';
import { provisionProcedural3DCampus } from '../data/virtualOffice3DConfig';
import { executeVisitorCommand } from '../components/virtual-office/three/visitorCommandParser';
import { evaluateAutonomousBubbles } from '../components/virtual-office/three/chatBubbleEngine';
import { getLocalizedCommandCatalog } from '../data/virtualOfficeDialogueBank';
import type { Project } from '../types/project';

describe('Dynamic Bilingual i18n (ID / EN) Toggle Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = 'id';
    resetProjectsCache();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const target = String(url);
      if (target.includes('/api/projects')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: (rawProjects as Array<Record<string, unknown>>).map((p) => ({
              ...p,
              publishState: 'PUBLISHED',
            })),
            source: 'cms-live',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (target.includes('/api/settings')) {
        return new Response(JSON.stringify({ success: false }), { status: 404 });
      }
      return new Response('Not Found', { status: 404 });
    });
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    resetProjectsCache();
  });

  it('defaults to Indonesian and toggles dynamically to English and back across Home, Navbar & Footer', () => {
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/']}>
          <Navbar />
          <HomePage />
          <Footer />
        </MemoryRouter>
      </LanguageProvider>
    );

    // Default ID state
    expect(document.documentElement.lang).toBe('id');
    expect(screen.getAllByText('Beranda').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Koleksi Proyek').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Tentang Developer').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Game Indie, Aplikasi Mobile & Sistem Otomasi')).toBeInTheDocument();
    expect(screen.getByText('Transparansi Biaya')).toBeInTheDocument();

    // Toggle ID -> EN
    const toggleButtons = screen.getAllByRole('button', { name: /ganti bahasa \(id \/ en\)/i });
    fireEvent.click(toggleButtons[0]);

    expect(document.documentElement.lang).toBe('en');
    expect(window.localStorage.getItem('sleepykoala_lang')).toBe('en');
    expect(screen.getAllByText('Home').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Projects').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('About & CV').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Indie Games, Mobile Apps')).toBeInTheDocument();
    expect(screen.getByText('Explore Projects')).toBeInTheDocument();
    expect(screen.getByText('Cost Transparency')).toBeInTheDocument();
    expect(screen.getAllByText('Feedback & Bug Report Form').length).toBeGreaterThanOrEqual(2);

    // Toggle back EN -> ID
    fireEvent.click(toggleButtons[0]);

    expect(document.documentElement.lang).toBe('id');
    expect(window.localStorage.getItem('sleepykoala_lang')).toBe('id');
    expect(screen.getAllByText('Beranda').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Game Indie, Aplikasi Mobile & Sistem Otomasi')).toBeInTheDocument();
    expect(screen.getByText('Transparansi Biaya')).toBeInTheDocument();
  });

  it('persists EN preference in localStorage and localizes AboutPage CV headings and buttons', () => {
    window.localStorage.setItem('sleepykoala_lang', 'en');

    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/about']}>
          <Navbar />
          <AboutPage />
        </MemoryRouter>
      </LanguageProvider>
    );

    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByText('Professional CV & Profile')).toBeInTheDocument();
    expect(screen.getByText('Download CV (EN PDF)')).toBeInTheDocument();
    expect(screen.getByText('Work Experience')).toBeInTheDocument();
    expect(screen.getByText('Tools & Tech Stack')).toBeInTheDocument();
  });

  it('localizes ProjectsPage catalog, cards, and official branding assets cleanly in EN mode', async () => {
    window.localStorage.setItem('sleepykoala_lang', 'en');

    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={['/projects']}>
          <ProjectsPage />
        </MemoryRouter>
      </LanguageProvider>
    );

    expect(await screen.findByText('Google Play & Studio Project Directory')).toBeInTheDocument();
    expect(screen.getByText(/Core Studio & Google Play Projects/i)).toBeInTheDocument();
    expect(screen.getByText(/Full Studio Workspace Catalog/i)).toBeInTheDocument();
    expect(screen.getAllByText('Project Details').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Open Public Link').length).toBeGreaterThanOrEqual(1);

    // Ensure zero leaked Indonesian copy from core catalog/cards/buttons
    const bodyText = document.body.textContent || '';
    expect(bodyText).not.toContain('Aplikasi manajemen');
    expect(bodyText).not.toContain('Proyek Inti Google Play');
    expect(bodyText).not.toContain('Detail Proyek');
    expect(bodyText).not.toContain('Buka Tautan Publik');
    expect(bodyText).not.toContain('Coba Lagi');

    // Official branding assets on catalog images
    const allImages = Array.from(document.querySelectorAll('img'));
    const srcs = allImages.map((img) => img.getAttribute('src') || '');
    expect(srcs).toContain('/assets/projects/clear-the-desert/icon.png');
    expect(srcs).toContain('/assets/projects/dompetnalar/icon.png');
    expect(srcs).toContain('/assets/projects/idle-mining/icon.png');
    expect(srcs).toContain('/assets/projects/youtube/blockhewn.png');
    expect(srcs).toContain('/assets/projects/youtube/ifparadox.png');
  });

  it('localizes 3D Virtual Office command catalog, /pizza feedback, and crew bubbles cleanly in EN mode', () => {
    const enCatalog = getLocalizedCommandCatalog('en');
    expect(enCatalog.length).toBeGreaterThanOrEqual(5);
    for (const cmd of enCatalog) {
      expect(cmd.description).not.toMatch(/Menepuk|Menyajikan|Mengirim|Menyalakan|Meledakkan/);
    }

    const { crew } = provisionProcedural3DCampus(rawProjects as Project[], 'en');
    expect(crew.length).toBeGreaterThanOrEqual(5);
    for (const member of crew) {
      expect(member.currentActivityLog).not.toContain('Bekerja pada modul');
    }

    const pizzaResult = executeVisitorCommand('/pizza', crew, null, 'en');
    expect(pizzaResult.feedback.success).toBe(true);
    const feedbackText = `${pizzaResult.feedback.message} ${pizzaResult.activityLog?.message ?? ''}`;
    expect(feedbackText).not.toMatch(/Kurir|Semua kru|Selesai|Peta/);

    const bubbleUpdated = evaluateAutonomousBubbles(
      pizzaResult.updatedCrew.map((c) => ({ ...c, activeChatBubble: null, currentState: 'WORKING_AT_DESK' })),
      Date.now(),
      'en'
    );
    const activeBubbles = bubbleUpdated.filter((c) => Boolean(c.activeChatBubble));
    for (const member of activeBubbles) {
      expect(member.activeChatBubble?.text || '').not.toMatch(/Mantap|Gimana|Kerja bagus|Yuk/);
    }
  });
});
