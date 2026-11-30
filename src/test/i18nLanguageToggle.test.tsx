import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { HomePage } from '../pages/HomePage';
import { AboutPage } from '../pages/AboutPage';
import { resetProjectsCache } from '../services/projectService';
import rawProjects from '../data/projects.json';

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
});
