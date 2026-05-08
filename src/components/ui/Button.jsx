/**
 * Button.jsx
 *
 * Wrapped with React.forwardRef() so parent components can attach refs when
 * needed — for example, to programmatically focus a button, or to use it as
 * an anchor target for a tooltip/popover library.
 *
 * Without forwardRef, passing ref={someRef} to <Button> would:
 *   1. Log the "Function components cannot be given refs" warning.
 *   2. Leave someRef.current as null, silently breaking the caller.
 *
 * The displayName is set explicitly so the component appears as "Button" in
 * React DevTools rather than the anonymous "ForwardRef" label.
 */

import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// ─── Style maps (defined outside the component – created once, not per render)

const VARIANTS = {
  primary:   'bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white shadow-brand hover:shadow-md',
  secondary: 'bg-surface-800 hover:bg-surface-700 text-white border border-surface-700',
  ghost:     'hover:bg-surface-800 text-slate-300 hover:text-white',
  danger:    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white',
  success:   'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white',
  outline:   'border border-surface-700 text-slate-300 hover:bg-surface-800 hover:text-white',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-2.5 text-sm gap-2',
};

// ─── Component ────────────────────────────────────────────────────────────────

const Button = forwardRef(function Button(
  {
    children,
    variant  = 'primary',
    size     = 'md',
    loading  = false,
    disabled = false,
    className = '',
    icon: Icon,
    type = 'button',   /* default to "button" so forms don't submit accidentally */
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium',
        'transition-all duration-200 select-none',
        'focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:ring-offset-1 focus:ring-offset-surface-900',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'font-body',
        VARIANTS[variant] ?? VARIANTS.primary,
        SIZES[size]       ?? SIZES.md,
        className,
      )}
      {...props}
    >
      {/* Show spinner while loading, icon otherwise */}
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" aria-hidden="true" />
      ) : Icon ? (
        <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
      ) : null}

      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
