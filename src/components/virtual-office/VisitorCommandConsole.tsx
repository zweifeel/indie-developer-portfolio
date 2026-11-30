/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VISITOR COMMAND CONSOLE (LAPIS 3)
 * 
 * Interactive Command Input Bar, Quick Action Chips, and Command Guide Modal.
 * Allows visitors to trigger real-time 3D actions (wake up, serve coffee, pizza, etc.).
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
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
  VISITOR_COMMAND_CATALOG,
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
  const { locale } = useLanguage();
  const vo = locale.virtualOffice;
  const [inputText, setInputText] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(isDefaultMinimized);

  useEffect(() => {
    setIsMinimized(isDefaultMinimized);
  }, [isDefaultMinimized]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onExecuteCommand(inputText.trim());
    setInputText('');
  };

  const handleChipClick = (cmd: string) => {
    onExecuteCommand(cmd);
  };

  // 1. Minimized State: Sleek, compact floating bar freeing 100% of the 3D office view
  if (isMinimized) {
    return (
      <div className={`transition-all duration-300 ease-out ${className}`} data-testid="visitor-console-minimized">
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="group flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-[#D97757]/50 bg-[#181B21]/95 hover:bg-[#1C2029] backdrop-blur-md shadow-2xl text-[#F2F0EB] transition-all hover:scale-[1.02] cursor-pointer w-full sm:w-auto"
          title={vo.consoleMinimizedTitle}
          data-testid="expand-command-console"
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6B9E78] shrink-0" />
            <Sparkles className="w-4 h-4 text-[#D97757] shrink-0" />
            <span className="text-xs font-mono font-bold text-[#F2F0EB] uppercase tracking-wider">
              {vo.consoleMinimizedTitle}
            </span>
            {focusedProjectName && (
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#111317] border border-[#D97757]/40 text-[10px] font-mono text-[#D97757]">
                {vo.targetPrefix}: {focusedProjectName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#D97757] font-semibold flex items-center gap-1 group-hover:text-[#F2F0EB]">
              <span>{vo.consoleOpenBtn}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>

        {/* Floating feedback preview even when minimized */}
        {lastFeedback && (
          <div
            className={`mt-2 p-2 px-3 rounded-xl border flex items-center gap-2 text-xs transition-all shadow-md ${
              lastFeedback.success
                ? 'border-[#6B9E78]/50 bg-[#181B21]/95 text-[#D6D3CD]'
                : 'border-[#D4A359]/50 bg-[#181B21]/95 text-[#D4A359]'
            }`}
          >
            {lastFeedback.success ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6B9E78] shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-[#D4A359] shrink-0" />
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
      <div className="p-3 sm:p-4 rounded-2xl border border-[#272B35] bg-[#181B21]/95 backdrop-blur-md shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#6B9E78]" />
            <span className="text-xs font-mono font-semibold text-[#F2F0EB] uppercase tracking-wider">
              {vo.consoleHeader}
            </span>
            {focusedProjectName && (
              <span className="px-2 py-0.5 rounded-full bg-[#111317] border border-[#D97757]/40 text-[10px] font-mono text-[#D97757]">
                {vo.targetPrefix}: {focusedProjectName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[#272B35] hover:border-[#D97757]/50 bg-[#111317] hover:bg-[#1C2029] text-[#9E9B95] hover:text-[#F2F0EB] text-[11px] font-medium transition-colors"
              title={vo.guideBtn}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{vo.guideBtn}</span>
            </button>

            {/* Minimize Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-[#272B35] hover:border-[#D4A359]/50 bg-[#111317] hover:bg-[#1C2029] text-[#9E9B95] hover:text-[#D4A359] text-[11px] font-medium transition-colors"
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
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#272B35] bg-[#111317] text-[#F2F0EB] placeholder-[#78756F] text-xs sm:text-sm focus:outline-none focus:border-[#D97757] focus:ring-1 focus:ring-[#D97757]/50 transition-all font-mono"
            />
            {inputText && (
              <button
                type="button"
                onClick={() => setInputText('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78756F] hover:text-[#F2F0EB]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#D97757] hover:bg-[#C26546] disabled:opacity-40 disabled:hover:bg-[#D97757] text-[#111317] font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{vo.sendBtn}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 2. Quick Action Chips (Touch-friendly for mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto pt-3 scrollbar-none">
          <span className="text-[10px] font-mono text-[#9E9B95] uppercase shrink-0">{vo.quickActionsLabel}</span>
          
          <button
            type="button"
            onClick={() => handleChipClick('/bangunkan')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#D4A359]/40 bg-[#111317] hover:bg-[#1C2029] text-[#D4A359] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <AlarmClock className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>{vo.cmdWake}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/kopi')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#D4A359]/40 bg-[#111317] hover:bg-[#1C2029] text-[#D6D3CD] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <Coffee className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>{vo.cmdCoffee}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/pizza')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#D97757]/40 bg-[#111317] hover:bg-[#1C2029] text-[#D97757] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <Pizza className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{vo.cmdPizza}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/lembur')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#7FA1C3]/40 bg-[#111317] hover:bg-[#1C2029] text-[#7FA1C3] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <Zap className="w-3.5 h-3.5 text-[#7FA1C3]" />
            <span>{vo.cmdOvertime}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/pesta')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#6B9E78]/40 bg-[#111317] hover:bg-[#1C2029] text-[#6B9E78] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <PartyPopper className="w-3.5 h-3.5 text-[#6B9E78]" />
            <span>{vo.cmdParty}</span>
          </button>

          <button
            type="button"
            onClick={() => handleChipClick('/tanya')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#7FA1C3]/40 bg-[#111317] hover:bg-[#1C2029] text-[#D6D3CD] text-xs font-medium transition-all shrink-0 hover:scale-[1.02]"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#7FA1C3]" />
            <span>{vo.cmdAsk}</span>
          </button>
        </div>
      </div>

      {/* 3. Feedback Banner */}
      {lastFeedback && (
        <div
          className={`p-3 rounded-2xl border flex items-start gap-2.5 text-xs transition-all animate-fadeIn ${
            lastFeedback.success
              ? 'border-[#6B9E78]/45 bg-[#181B21]/95 text-[#D6D3CD]'
              : 'border-[#D4A359]/45 bg-[#181B21]/95 text-[#D4A359]'
          }`}
        >
          {lastFeedback.success ? (
            <CheckCircle2 className="w-4 h-4 text-[#6B9E78] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#D4A359] shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <span className="font-semibold block">{lastFeedback.message}</span>
            <span className="text-[10px] text-[#9E9B95] font-mono">
              {vo.timeLabel}: {lastFeedback.timestamp} • {vo.commandLabel}: {lastFeedback.command}
            </span>
          </div>
        </div>
      )}

      {/* 4. Cheat-Sheet Command Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-3xl border border-[#272B35] bg-[#181B21] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#272B35] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D97757]" />
                <h3 className="text-lg font-bold text-[#F2F0EB]">
                  {vo.guideModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-xl text-[#9E9B95] hover:text-[#F2F0EB] hover:bg-[#1C2029] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#D6D3CD] leading-relaxed">
              {vo.guideModalDesc}
            </p>

            <div className="space-y-2.5">
              {VISITOR_COMMAND_CATALOG.map((cmd) => (
                <div
                  key={cmd.command}
                  className="p-3 rounded-2xl border border-[#272B35] bg-[#111317] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#D97757]">
                      {cmd.command}
                    </span>
                    <span className="text-xs">{cmd.icon} {cmd.label}</span>
                  </div>
                  <p className="text-xs text-[#D6D3CD]">{cmd.description}</p>
                  <div className="text-[11px] text-[#9E9B95] font-mono">
                    Alias: {cmd.aliases.join(', ')}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-5 py-2 rounded-xl bg-[#F2F0EB] hover:bg-white text-[#111317] font-semibold text-xs transition-colors"
              >
                {vo.closeGuide}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
