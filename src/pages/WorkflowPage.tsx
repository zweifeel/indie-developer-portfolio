import React from 'react';
import {
  Workflow,
  FileText,
  BookOpenCheck,
  Sparkles,
  ShieldCheck,
  Database,
  Layers,
  Terminal,
  UserCheck,
  Bot,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { SakugaButton } from '../components/SakugaButton';
import { usePageMeta } from '../hooks/usePageMeta';
import { useLanguage } from '../context/LanguageContext';
import {
  WORKFLOW_LAYERS_META,
  GUARDRAIL_DOMAINS_META,
  VERIFICATION_GATES_META,
  type WorkflowLayerKey,
} from '../data/workflowData';

const LAYER_ICONS: Record<WorkflowLayerKey, React.ComponentType<{ className?: string }>> = {
  rules: BookOpenCheck,
  briefs: FileText,
  skills: Sparkles,
  verification: ShieldCheck,
  memory: Database,
};

export const WorkflowPage: React.FC = () => {
  const { locale } = useLanguage();
  const wf = locale.workflow;

  usePageMeta({
    title: locale.meta.workflowTitle,
    description: locale.meta.workflowDesc,
    canonicalPath: '/workflow',
  });

  const threeLayerSteps = [
    { number: '01', title: wf.threeLayerSteps.step1Label, desc: wf.threeLayerSteps.step1Desc },
    { number: '02', title: wf.threeLayerSteps.step2Label, desc: wf.threeLayerSteps.step2Desc },
    { number: '03', title: wf.threeLayerSteps.step3Label, desc: wf.threeLayerSteps.step3Desc },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-14">
      {/* Hero Section */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-xs font-mono text-[var(--accent-text)]">
          <Workflow className="w-3.5 h-3.5 shrink-0" />
          <span>{wf.badge}</span>
        </div>

        <div className="space-y-3 max-w-3xl">
          <h1 className="text-2xl sm:text-4xl font-bold text-[var(--text-heading-primary)] tracking-tight leading-tight">
            {wf.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {wf.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <SakugaButton to="/projects" variant="primary">
            <span>{wf.ctaProjects}</span>
            <ArrowRight className="w-4 h-4" />
          </SakugaButton>
          <SakugaButton to="/about" variant="secondary">
            <span>{wf.ctaAbout}</span>
          </SakugaButton>
        </div>
      </section>

      {/* 5-Layer Agent OS Architecture */}
      <section className="space-y-6" aria-labelledby="agent-os-layers-heading">
        <div className="space-y-1.5">
          <h2
            id="agent-os-layers-heading"
            className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight"
          >
            {wf.layersTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{wf.layersSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {WORKFLOW_LAYERS_META.map((layer) => {
            const Icon = LAYER_ICONS[layer.key];
            const copy = wf.layers[layer.key];
            return (
              <article
                key={layer.key}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-[var(--text-metadata)]">
                      LAYER {layer.code}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-heading-primary)] leading-snug">
                    {copy.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {copy.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)]">
                  <code className="text-xs font-mono text-[var(--accent-text)] break-words">
                    {layer.artifactRef}
                  </code>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3-Layer Build Pipeline */}
      <section
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6"
        aria-labelledby="three-layer-heading"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <Layers className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2
              id="three-layer-heading"
              className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight"
            >
              {wf.threeLayerTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{wf.threeLayerSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {threeLayerSteps.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-2 min-w-0"
            >
              <div className="text-xs font-mono font-semibold text-[var(--accent-text)]">
                {step.title}
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Human-in-the-Loop Guardrails */}
      <section className="space-y-6" aria-labelledby="guardrails-heading">
        <div className="space-y-1.5">
          <h2
            id="guardrails-heading"
            className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight"
          >
            {wf.guardrailsTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{wf.guardrailsSubtitle}</p>
        </div>

        {/* Mobile Card Stack (< md, zero horizontal overflow at 390px) */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {GUARDRAIL_DOMAINS_META.map(({ key }) => {
            const row = wf.guardrails[key];
            return (
              <div
                key={key}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-3 min-w-0"
              >
                <h3 className="text-sm font-semibold text-[var(--text-heading-primary)]">
                  {row.domain}
                </h3>
                <div className="space-y-2 text-xs leading-relaxed">
                  <div className="rounded-lg bg-[var(--bg-surface)] p-3 border border-[var(--border-subtle)] space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--text-metadata)]">
                      <Bot className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                      <span>{wf.guardrailsAgentHeader}</span>
                    </div>
                    <p className="text-[var(--text-secondary)]">{row.agent}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-surface)] p-3 border border-[var(--accent-border)] space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--accent-text)]">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{wf.guardrailsHumanHeader}</span>
                    </div>
                    <p className="text-[var(--text-body)]">{row.human}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <th className="py-3.5 px-5 text-xs font-mono uppercase tracking-wider text-[var(--text-metadata)]">
                  {wf.guardrailsDomainHeader}
                </th>
                <th className="py-3.5 px-5 text-xs font-mono uppercase tracking-wider text-[var(--text-metadata)]">
                  {wf.guardrailsAgentHeader}
                </th>
                <th className="py-3.5 px-5 text-xs font-mono uppercase tracking-wider text-[var(--accent-text)]">
                  {wf.guardrailsHumanHeader}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {GUARDRAIL_DOMAINS_META.map(({ key }) => {
                const row = wf.guardrails[key];
                return (
                  <tr key={key} className="align-top">
                    <td className="py-4 px-5 font-semibold text-[var(--text-heading-primary)] w-1/4">
                      {row.domain}
                    </td>
                    <td className="py-4 px-5 text-[var(--text-secondary)] w-3/8 leading-relaxed">
                      {row.agent}
                    </td>
                    <td className="py-4 px-5 text-[var(--text-body)] w-3/8 leading-relaxed">
                      {row.human}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* FOSS Toolchain & Quality Gates */}
      <section
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 space-y-6"
        aria-labelledby="proof-gates-heading"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <Terminal className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2
              id="proof-gates-heading"
              className="text-xl sm:text-2xl font-bold text-[var(--text-heading-primary)] tracking-tight"
            >
              {wf.proofTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{wf.proofSubtitle}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {VERIFICATION_GATES_META.map((gate) => {
            const item = wf.proofItems[gate.key];
            return (
              <div
                key={gate.key}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex items-start gap-3 min-w-0"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-heading-primary)]">
                    {item.label}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.detail}
                  </p>
                  <code className="inline-block text-[11px] font-mono text-[var(--accent-text)] pt-0.5 break-all">
                    {gate.commandOrAnchor}
                  </code>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
