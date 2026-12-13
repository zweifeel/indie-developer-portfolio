import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext';
import { WorkflowPage } from '../pages/WorkflowPage';
import { Navbar } from '../components/Navbar';
import { WORKFLOW_LAYERS_META, GUARDRAIL_DOMAINS_META, VERIFICATION_GATES_META } from '../data/workflowData';
import { id as idLocale } from '../locales/id';
import { en as enLocale } from '../locales/en';

describe('WorkflowPage & Navigation Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders all 5 Agent OS layers, guardrails, and FOSS proof gates in Indonesian by default', () => {
    render(
      <MemoryRouter initialEntries={['/workflow']}>
        <LanguageProvider>
          <WorkflowPage />
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: idLocale.workflow.title })).toBeTruthy();
    expect(screen.getByText(idLocale.workflow.badge)).toBeTruthy();

    for (const layer of WORKFLOW_LAYERS_META) {
      expect(screen.getByText(idLocale.workflow.layers[layer.key].title)).toBeTruthy();
      expect(screen.getByText(layer.artifactRef)).toBeTruthy();
    }

    for (const domain of GUARDRAIL_DOMAINS_META) {
      expect(screen.getAllByText(idLocale.workflow.guardrails[domain.key].domain).length).toBeGreaterThan(0);
    }

    for (const gate of VERIFICATION_GATES_META) {
      expect(screen.getByText(idLocale.workflow.proofItems[gate.key].label)).toBeTruthy();
    }
  });

  it('switches cleanly to English without mixed Indonesian headings when sleepykoala_lang is en', () => {
    window.localStorage.setItem('sleepykoala_lang', 'en');

    render(
      <MemoryRouter initialEntries={['/workflow']}>
        <LanguageProvider>
          <WorkflowPage />
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: enLocale.workflow.title })).toBeTruthy();
    expect(screen.queryByText(idLocale.workflow.title)).toBeNull();
    expect(screen.getByText(enLocale.workflow.layers.rules.title)).toBeTruthy();
    expect(screen.getByText(enLocale.workflow.proofTitle)).toBeTruthy();
  });

  it('includes /workflow link in Navbar and localizes label across ID and EN toggles', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <LanguageProvider>
          <Navbar />
        </LanguageProvider>
      </MemoryRouter>
    );

    const idLink = screen.getByRole('link', { name: idLocale.nav.workflow });
    expect(idLink.getAttribute('href')).toBe('/workflow');

    const langToggle = screen.getAllByRole('button', { name: 'Ganti bahasa (ID / EN)' })[0];
    fireEvent.click(langToggle);

    const enLink = screen.getByRole('link', { name: enLocale.nav.workflow });
    expect(enLink.getAttribute('href')).toBe('/workflow');
  });
});
