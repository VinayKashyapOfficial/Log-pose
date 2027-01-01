import React, { useEffect } from 'react';
import { Check, Loader2, X } from 'lucide-react';

/* ─── Button (@amplitude/core-ui spec) ───────────────────────────────── */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'tertiary-alt';
export type ButtonSize = 'medium' | 'small';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isDanger?: boolean;
  isLoading?: boolean;
  iconOnly?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  isDanger = false,
  isLoading = false,
  iconOnly = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const isDisabled = disabled || isLoading;

  const sizeClasses =
    size === 'small'
      ? iconOnly
        ? 'h-6 w-6 text-xs'
        : 'h-6 px-2.5 text-xs gap-1.5'
      : iconOnly
        ? 'h-8 w-8 text-sm'
        : 'h-8 px-3.5 text-sm gap-1.5';

  let colorStyle: React.CSSProperties = {};
  let variantClasses = '';

  if (variant === 'primary') {
    if (isDanger) {
      colorStyle = {
        backgroundColor: 'var(--amp-red)',
        color: 'var(--amp-white)',
        borderColor: 'var(--amp-red)',
      };
      variantClasses = 'border lp-glow-btn';
    } else {
      colorStyle = {
        backgroundColor: 'var(--bg-accent)',
        color: 'var(--amp-white)',
        borderColor: 'rgba(255, 168, 174, 0.3)',
      };
      variantClasses = 'border lp-glow-btn';
    }
  } else if (variant === 'secondary') {
    colorStyle = {
      backgroundColor: 'var(--btn-secondary-bg)',
      color: 'var(--btn-secondary-text)',
      borderColor: isDanger ? 'var(--amp-red)' : 'var(--btn-secondary-border)',
    };
    variantClasses =
      'border backdrop-blur-md hover:bg-[var(--btn-secondary-hover)] hover:border-[var(--border-strong)] hover:-translate-y-[1px] active:scale-[0.97]';
  } else if (variant === 'tertiary') {
    colorStyle = {
      backgroundColor: 'transparent',
      color: 'var(--btn-tertiary-text)',
      borderColor: 'transparent',
    };
    variantClasses = 'hover:bg-[var(--btn-tertiary-hover)] active:scale-[0.97]';
  } else {
    colorStyle = {
      backgroundColor: 'transparent',
      color: 'var(--btn-tertiary-alt-text)',
      borderColor: 'transparent',
    };
    variantClasses = 'hover:bg-[var(--btn-tertiary-alt-hover)] active:scale-[0.97]';
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      style={colorStyle}
      className={`inline-flex items-center justify-center rounded-xl font-medium whitespace-nowrap transition-all duration-200 select-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-3.5 w-3.5 amp-spin shrink-0" />}
      {children}
    </button>
  );
};

/* ─── Card ────────────────────────────────────────────────────────────── */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  subtle?: boolean;
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  subtle = false,
  className = '',
  style,
  children,
  ...props
}) => (
  <div
    style={{
      backgroundColor: subtle ? 'var(--bg-surface)' : 'var(--bg-elevated)',
      borderColor: 'var(--border-default)',
      boxShadow: subtle
        ? '0 4px 16px rgba(0, 6, 18, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
        : 'var(--shadow-xs)',
      ...style,
    }}
    className={`rounded-2xl border lp-crystal-card transition-all duration-200 ${
      interactive ? 'lp-card-lift cursor-pointer' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

/* ─── Badge (monochrome / primary text ONLY, optional non-text dot) ───── */
export type BadgeDotTone = 'canon' | 'mixed' | 'filler' | 'movie' | 'special' | 'alert' | 'danger';

export interface BadgeProps {
  children: React.ReactNode;
  dotTone?: BadgeDotTone;
  active?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, dotTone, active = false, className = '' }) => {
  const dotColorMap: Record<BadgeDotTone, string> = {
    canon: 'var(--dot-canon)',
    mixed: 'var(--dot-mixed)',
    filler: 'var(--dot-filler)',
    movie: 'var(--dot-movie)',
    special: 'var(--dot-special)',
    alert: 'var(--dot-alert)',
    danger: 'var(--dot-danger)',
  };

  return (
    <span
      style={{
        backgroundColor: active ? 'var(--bg-accent-soft)' : 'var(--bg-surface)',
        color: active ? 'var(--text-link)' : 'var(--text-secondary)',
        borderColor: active ? 'var(--text-link)' : 'var(--border-default)',
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 type-text-xs whitespace-nowrap ${className}`}
    >
      {dotTone && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: dotColorMap[dotTone] }}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};

/* ─── Chip (interactive filter pill) ──────────────────────────────────── */
export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  count?: number;
  dotTone?: BadgeDotTone;
}

export const Chip: React.FC<ChipProps> = ({
  selected = false,
  count,
  dotTone,
  className = '',
  children,
  ...props
}) => {
  const dotColorMap: Record<BadgeDotTone, string> = {
    canon: 'var(--dot-canon)',
    mixed: 'var(--dot-mixed)',
    filler: 'var(--dot-filler)',
    movie: 'var(--dot-movie)',
    special: 'var(--dot-special)',
    alert: 'var(--dot-alert)',
    danger: 'var(--dot-danger)',
  };

  return (
    <button
      type="button"
      style={{
        backgroundColor: selected ? 'var(--bg-inverse)' : 'var(--bg-elevated)',
        color: selected ? 'var(--text-inverse)' : 'var(--text-secondary)',
        borderColor: selected ? 'var(--bg-inverse)' : 'var(--border-default)',
      }}
      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border type-text-s whitespace-nowrap cursor-pointer transition-all duration-150 hover:border-[var(--border-strong)] ${className}`}
      {...props}
    >
      {dotTone && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: selected ? 'var(--text-link-on-inverse)' : dotColorMap[dotTone] }}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
      {typeof count === 'number' && (
        <span
          className="type-text-xs tabular-nums opacity-70"
        >
          {count}
        </span>
      )}
    </button>
  );
};

/* ─── Progress ────────────────────────────────────────────────────────── */
export interface ProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  secondaryValue?: number;
  label?: string;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  size = 'md',
  secondaryValue = 0,
  label,
  className = '',
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const secondaryPct =
    max > 0 ? Math.min(100 - pct, Math.max(0, (secondaryValue / max) * 100)) : 0;
  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      style={{ backgroundColor: 'rgba(186, 224, 255, 0.12)' }}
      className={`w-full overflow-hidden rounded-full flex ${heightClass} ${className}`}
    >
      <div
        style={{
          width: `${pct}%`,
          background:
            'linear-gradient(90deg, var(--op-gold-deep) 0%, var(--op-gold) 45%, var(--op-gold-bright) 100%)',
        }}
        className={`h-full rounded-full transition-all duration-500 ease-out ${
          pct > 0 ? 'lp-progress-shimmer' : ''
        }`}
      />
      {secondaryPct > 0 && (
        <div
          style={{ width: `${secondaryPct}%`, backgroundColor: 'var(--dot-mixed)' }}
          className="h-full transition-all duration-500 ease-out"
        />
      )}
    </div>
  );
};

/* ─── Checkbox ────────────────────────────────────────────────────────── */
export interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  ariaLabel,
  size = 'md',
  indeterminate = false,
  disabled = false,
  className = '',
}) => {
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const filled = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      disabled={disabled}
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange();
      }}
      style={{
        backgroundColor: filled ? 'var(--bg-accent)' : 'var(--bg-elevated)',
        borderColor: filled ? 'var(--bg-accent)' : 'var(--border-strong)',
        color: 'var(--amp-white)',
      }}
      className={`inline-flex items-center justify-center rounded-md border transition-all duration-200 shrink-0 cursor-pointer hover:border-[var(--text-link)] hover:scale-105 active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed ${
        checked ? 'lp-pop' : ''
      } ${dim} ${className}`}
    >
      {checked && <Check className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} strokeWidth={2.75} />}
      {!checked && indeterminate && <span className="h-0.5 w-2.5 rounded-full bg-current" />}
    </button>
  );
};

/* ─── Switch ──────────────────────────────────────────────────────────── */
export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  ariaLabel,
  className = '',
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel || label}
    onClick={() => onChange(!checked)}
    className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${className}`}
  >
    <span
      style={{
        backgroundColor: checked ? 'var(--bg-accent)' : 'var(--border-strong)',
      }}
      className="relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-150"
    >
      <span
        style={{
          backgroundColor: 'var(--amp-white)',
          transform: checked ? 'translateX(18px)' : 'translateX(2px)',
        }}
        className="absolute top-0.5 h-4 w-4 rounded-full shadow-xs transition-transform duration-150"
      />
    </span>
    {label && <span className="type-text-s" style={{ color: 'var(--text-primary)' }}>{label}</span>}
  </button>
);

/* ─── Input ───────────────────────────────────────────────────────────── */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  onClear?: () => void;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ leadingIcon, onClear, value, className = '', style, ...props }, ref) => (
    <div className={`relative flex items-center ${className}`}>
      {leadingIcon && (
        <span
          className="pointer-events-none absolute left-3 flex items-center"
          style={{ color: 'var(--text-muted)' }}
        >
          {leadingIcon}
        </span>
      )}
      <input
        ref={ref}
        value={value}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          borderColor: 'var(--border-default)',
          ...style,
        }}
        className={`h-9 w-full rounded-lg border type-text-s placeholder:text-[var(--text-disabled)] transition-colors duration-150 focus:border-[var(--text-link)] ${
          leadingIcon ? 'pl-9' : 'pl-3'
        } ${onClear && value ? 'pr-8' : 'pr-3'}`}
        {...props}
      />
      {onClear && value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear input"
          style={{ color: 'var(--text-muted)' }}
          className="absolute right-2 rounded p-1 cursor-pointer hover:bg-[var(--bg-hover)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
);
Input.displayName = 'Input';

/* ─── Separator ───────────────────────────────────────────────────────── */
export const Separator: React.FC<{ className?: string }> = ({ className = '' }) => (
  <hr className={`border-0 border-t ${className}`} style={{ borderColor: 'var(--divider)' }} />
);

/* ─── Tabs ────────────────────────────────────────────────────────────── */
export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  fullWidth = false,
  className = '',
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
        borderColor: 'var(--border-default)',
        backdropFilter: 'blur(12px)',
      }}
      className={`${fullWidth ? 'flex w-full' : 'inline-flex'} items-center gap-1 rounded-xl border p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            style={{
              backgroundColor: active ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
              color: active ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: active
                ? '0 4px 14px rgba(0, 6, 18, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.24)'
                : 'none',
            }}
            className={`${
              fullWidth ? 'flex-1 basis-0 min-w-0 justify-center h-9' : 'h-7'
            } inline-flex items-center gap-1.5 px-3 rounded-lg type-text-s whitespace-nowrap cursor-pointer transition-all duration-200`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="type-text-xs tabular-nums opacity-70">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Dialog ──────────────────────────────────────────────────────────── */
export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'rgba(10, 22, 42, 0.62)',
          borderColor: 'rgba(220, 238, 255, 0.24)',
          boxShadow: 'var(--shadow-md)',
        }}
        className={`w-full ${maxWidthClass} max-h-[88vh] flex flex-col rounded-2xl border lp-glass lp-crystal-card amp-animate-in`}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div>
            <h2 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
              {title}
            </h2>
            {description && (
              <p className="mt-1 type-text-s" style={{ color: 'var(--text-muted)' }}>
                {description}
              </p>
            )}
          </div>
          <Button variant="tertiary-alt" iconOnly onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="overflow-y-auto px-6 py-5 amp-scroll">{children}</div>
      </div>
    </div>
  );
};

/* ─── Drawer ──────────────────────────────────────────────────────────── */
export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  widthClass?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerActions,
  children,
  widthClass = 'max-w-2xl',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'rgba(7, 17, 34, 0.68)',
          borderColor: 'rgba(220, 238, 255, 0.22)',
          boxShadow: 'var(--shadow-md)',
        }}
        className={`h-full w-full ${widthClass} flex flex-col border-l lp-glass amp-drawer-in`}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4 shrink-0"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3">{title}</div>
            {subtitle && (
              <div className="mt-1 type-text-s" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <Button variant="tertiary-alt" iconOnly onClick={onClose} aria-label="Close panel">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 amp-scroll">{children}</div>
      </div>
    </div>
  );
};

/* ─── Empty State ─────────────────────────────────────────────────────── */
export const Empty: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div
    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
    className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center"
  >
    <div
      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}
      className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border"
    >
      {icon}
    </div>
    <h3 className="type-title-xs" style={{ color: 'var(--text-primary)' }}>
      {title}
    </h3>
    <p className="mt-1 max-w-sm type-text-s" style={{ color: 'var(--text-muted)' }}>
      {description}
    </p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
