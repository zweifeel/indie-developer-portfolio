import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { playUiTap } from '../services/studioAudioService';

let sakugaLoaded = false;

function canUseSakugaCanvas(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (typeof customElements === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    return typeof testCanvas.getContext === 'function' && testCanvas.getContext('2d') !== null;
  } catch {
    return false;
  }
}

export interface SakugaButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  size?: 'md' | 'sm' | 'xs';
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  title?: string;
}

export const SakugaButton: React.FC<SakugaButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  target,
  rel,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ariaLabel,
  title,
}) => {
  const navigate = useNavigate();
  const btnRef = useRef<HTMLElement | null>(null);
  const useCustomEl = canUseSakugaCanvas();

  useEffect(() => {
    if (!useCustomEl || sakugaLoaded) return;
    sakugaLoaded = true;
    import('../lib/sakuga-button.js').catch(() => {
      // Safe fallback in headless/restricted environments
    });
  }, [useCustomEl]);

  const handleAction = () => {
    if (disabled) return;
    playUiTap();
    if (onClick) onClick();
    if (to) {
      navigate(to);
      return;
    }
    if (href) {
      if (target === '_blank') {
        window.open(href, '_blank', rel || 'noopener,noreferrer');
      } else {
        window.location.href = href;
      }
    }
  };

  const sizeClasses =
    size === 'xs'
      ? 'px-2.5 py-1.5 text-xs'
      : size === 'sm'
        ? 'px-4 py-2 text-xs'
        : 'px-5 py-2.5 text-sm';

  const fallbackClassName = `inline-flex items-center justify-center gap-2 rounded-[12px] ${sizeClasses} font-semibold transition-all duration-150 hover:scale-[1.02] active:scale-[0.97] cursor-pointer ${
    variant === 'primary'
      ? 'bg-[var(--bg-card)] text-[var(--text-heading-primary)] border-2 border-[var(--accent)] shadow-[4px_5px_0_var(--accent-shadow)] hover:bg-[var(--bg-card-hover)]'
      : 'bg-[var(--bg-card)] text-[var(--text-heading-secondary)] border-2 border-[var(--border-default)] shadow-[4px_5px_0_var(--border-subtle)] hover:bg-[var(--bg-card-hover)]'
  } ${className}`;

  if (!useCustomEl) {
    if (to && !disabled) {
      return (
        <Link
          to={to}
          onClick={() => {
            playUiTap();
            if (onClick) onClick();
          }}
          aria-label={ariaLabel}
          title={title}
          className={fallbackClassName}
        >
          {children}
        </Link>
      );
    }

    if (href && !disabled) {
      return (
        <a
          href={href}
          target={target}
          rel={target === '_blank' ? rel || 'noopener noreferrer' : rel}
          onClick={() => {
            playUiTap();
            if (onClick) onClick();
          }}
          aria-label={ariaLabel}
          title={title}
          className={fallbackClassName}
        >
          {children}
        </a>
      );
    }

    return (
      <button
        type={type}
        disabled={disabled}
        onClick={handleAction}
        aria-label={ariaLabel}
        title={title}
        className={fallbackClassName}
      >
        {children}
      </button>
    );
  }

  return React.createElement(
    'sakuga-button',
    {
      ref: btnRef,
      variant: variant === 'secondary' ? 'secondary' : undefined,
      'data-size': size,
      role: to || href ? 'link' : undefined,
      type,
      disabled: disabled || undefined,
      onClick: handleAction,
      'aria-label': ariaLabel,
      title,
      className: `inline-block align-middle ${className}`,
    },
    <span className="inline-flex items-center gap-2">{children}</span>
  );
};
