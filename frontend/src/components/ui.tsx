import { X, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function Card({
  children,
  className = '',
  'data-testid': testId,
}: {
  children: ReactNode;
  className?: string;
  'data-testid'?: string;
}) {
  return (
    <div
      data-testid={testId}
      className={`rounded-2xl border border-line bg-card shadow-card ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  icon: Icon,
  title,
  subtitle,
  right,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-600">
            <Icon size={16} strokeWidth={1.75} />
          </span>
        )}
        <div>
          <h2 className="text-base font-extrabold leading-tight text-ink">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>
          )}
        </div>
      </div>
      {right}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  'data-testid': testId,
}: {
  'data-testid'?: string;
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'warm' | 'quiet';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-300';
  const variants: Record<string, string> = {
    primary: 'bg-sage-600 text-white hover:bg-sage-700 shadow-sm',
    secondary:
      'border border-line bg-card text-ink hover:bg-sage-50 hover:border-sage-200',
    ghost: 'text-ink-soft hover:bg-sage-50 hover:text-ink',
    warm: 'bg-clay-500 text-white hover:bg-clay-600 shadow-sm',
    quiet: 'bg-sage-50 text-sage-700 hover:bg-sage-100',
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  return (
    <button
      data-testid={testId}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  // Portal to <body>: an animated ancestor (transform) would otherwise trap the fixed overlay inside its card.
  return createPortal(
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`animate-fade-up flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-card shadow-lift sm:rounded-2xl ${
          wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h3 className="text-base font-extrabold text-ink">{title}</h3>
            {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-ink-faint hover:bg-sage-50 hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Badge({
  children,
  tone = 'sage',
}: {
  children: ReactNode;
  tone?: 'sage' | 'clay' | 'neutral';
}) {
  const tones: Record<string, string> = {
    sage: 'bg-sage-50 text-sage-700 border-sage-100',
    clay: 'bg-clay-50 text-clay-700 border-clay-100',
    neutral: 'bg-canvas text-ink-soft border-line',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
