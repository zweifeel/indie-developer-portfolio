/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VISITOR COMMAND CONSOLE (LAPIS 3)
 *
 * Interactive Command Input Bar, Quick Action Chips, and Native Command Guide Dialog.
 * Allows visitors to trigger real-time 3D actions (wake up, serve coffee, pizza, etc.).
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  HelpCircle,
  Sparkles,
  Coffee,
  AlarmClock,
  Pizza,
  Zap,
  PartyPopper,
  MessageSquare,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  VisitorCommandFeedback,
} from '../../types/virtualOffice3D';
import {
  getLocalizedCommandCatalog,
} from '../../data/virtualOfficeDialogueBank';
import { useLanguage } from '../../context/LanguageContext';

export interface VisitorCommandConsoleProps {
  onExecuteCommand: (commandText: string) => void;
  lastFeedback?: VisitorCommandFeedback | null;
  className?: string;
  focusedProjectName?: string | null;
  isDefaultMinimized?: boolean;
}

export const VisitorCommandConsole: React.FC<VisitorCommandConsoleProps> = ({
  onExecuteCommand,
  lastFeedback,
  className = '',
  focusedProjectName,
  isDefaultMinimized = false,
}) => {
  const { lang, locale } = useLanguage();
  const vo = locale.virtualOffice;
  const commandCatalog = getLocalizedCommandCatalog(lang);
  const [inputText, setInputText] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(isDefaultMinimized);
  const guideDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setIsMinimized(isDefaultMinimized);
  }, [isDefaultMinimized]);

  useEffect(() => {
    if (!showGuide) return;
    const el = guideDialogRef.current;
    if (!el) return;
    el.setAttribute('closedby', 'any');
    if (!el.open) {
      if (typeof el.showModal === 'function') {
        el.showModal();
      } else {
        el.setAttribute('open', '');
      }
    }
    return () => {
      if (typeof el.close === 'function' && el.open) {
        el.close();
      } else {
        el.removeAttribute('open');
      }
    };
  }, [showGuide]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onExecuteCommand(inputText.trim());
    setInputText('');
  };

  const handleChipClick = (cmd: string) => {
    onExecuteCommand(cmd);
  };

  if (isMinimized) {
    return (
      <div className={`transition-all duration-300 ease-out ${className}`} data-testid="visitor-console-minimized">
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="group flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 hover:bg-[var(--bg-card-hover)] backdrop-blur-md shadow-xl text-[var(--text-heading-primary)] transition-all cursor-pointer w-full sm:w-auto"
          title={vo.consoleMinimizedTitle}
          data-testid="expand-command-console"
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--status-ready-dot)] shrink-0" />
            <Sparkles className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
            <span className="text-xs font-mono font-bold text-[var(--text-heading-primary)] uppercase tracking-wider">
              {vo.consoleMinimizedTitle}
            </span>
            {focusedProjectName && (
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[10px] font-mono text-[var(--accent-text)]">
                {vo.targetPrefix}: {focusedProjectName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[var(--accent-text)] font-semibold flex items-center gap-1">
              <span>{vo.consoleOpenBtn}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>

        {lastFeedback && (
          <div className="mt-2 p-2 px-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 text-[var(--text-body)] flex items-center gap-2 text-xs transition-all shadow-md">
            {lastFeedback.success ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-ready-dot)] shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
            )}
            <span className="truncate text-[11px] font-medium">{lastFeedback.message}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-3 transition-all duration-300 ease-out ${className}`} data-testid="visitor-console-expanded">
      {/* 1. Command Input Bar */}
      <div className="p-3 sm:p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--status-ready-dot)]" />
            <span className="text-xs font-mono font-semibold text-[var(--text-heading-primary)] uppercase tracking-wider">
              {vo.consoleHeader}
            </span>
            {focusedProjectName && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[10px] font-mono text-[var(--accent-text)]">
                {vo.targetPrefix}: {focusedProjectName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] text-[11px] font-medium transition-colors cursor-pointer"
              title={vo.guideBtn}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{vo.guideBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] text-[11px] font-medium transition-colors cursor-pointer"
              title={vo.minimizeBtn}
              data-testid="minimize-command-console"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span>{vo.minimizeBtn}</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={vo.consolePlaceholder}
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading-primary)] placeholder-[var(--text-metadata)] text-xs sm:text-sm focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all font-mono"
            />
            {inputText && (
              <button
                type="button"
                onClick={() => setInputText('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-metadata)] hover:text-[var(--text-heading-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{vo.sendBtn}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 2. Quick Action Chips (Restrained Monochrome Style) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3">
          <span className="text-[10px] font-mono text-[var(--text-metadata)] uppercase shrink-0">{vo.quickActionsLabel}</span>

          <button
            type="button"
            onClick={() => handleChipClick('/bangunkan')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <AlarmClock className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{vo.cmdWake}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/kopi')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <span>{vo.cmdCoffee}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/pizza')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <Pizza className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <span>{vo.cmdPizza}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/lembur')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{vo.cmdOvertime}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/pesta')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <PartyPopper className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <span>{vo.cmdParty}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/tanya')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:text-[var(--text-heading-primary)] text-[var(--text-body)] text-xs font-medium transition-all shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{vo.cmdAsk}</span>
          </button>
        </div>
      </div>

      {/* 3. Feedback Banner */}
      {lastFeedback && (
        <div className="p-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]/95 text-[var(--text-body)] flex items-start gap-2.5 text-xs transition-all">
          {lastFeedback.success ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--status-ready-dot)] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <span className="font-semibold block text-[var(--text-heading-primary)]">{lastFeedback.message}</span>
            <span className="text-[10px] text-[var(--text-metadata)] font-mono">
              {vo.timeLabel}: {lastFeedback.timestamp} • {vo.commandLabel}: {lastFeedback.command}
            </span>
          </div>
        </div>
      )}

      {/* 4. Native Top-Layer Cheat-Sheet Command Guide Dialog */}
      {showGuide && (
        <dialog
          ref={guideDialogRef}
          aria-labelledby="command-guide-title"
          onCancel={(e) => {
            e.preventDefault();
            setShowGuide(false);
          }}
          onClick={(e) => {
            if (e.target === guideDialogRef.current) {
              setShowGuide(false);
            }
          }}
          className="portfolio-dialog w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-[var(--border-default)] bg-[var(--bg-card)] p-0 shadow-2xl text-[var(--text-body)]"
        >
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--accent-text)]" />
                <h3 id="command-guide-title" className="text-lg font-bold text-[var(--text-heading-primary)]">
                  {vo.guideModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={vo.closeGuide}
                className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-heading-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-body)] leading-relaxed">
              {vo.guideModalDesc}
            </p>

            <div className="space-y-2.5">
              {commandCatalog.map((cmd) => (
                <div
                  key={cmd.command}
                  className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--accent-text)]">
                      {cmd.command}
                    </span>
                    <span className="text-xs text-[var(--text-heading-secondary)]">{cmd.icon} {cmd.label}</span>
                  </div>
                  <p className="text-xs text-[var(--text-body)]">{cmd.description}</p>
                  <div className="text-[11px] text-[var(--text-metadata)] font-mono">
                    {lang === 'en' ? 'Aliases' : 'Alias'}: {cmd.aliases.join(', ')}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-5 py-2 rounded-xl bg-[var(--text-heading-primary)] text-[var(--bg-main)] hover:opacity-90 font-semibold text-xs transition-opacity cursor-pointer"
              >
                {vo.closeGuide}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
};
