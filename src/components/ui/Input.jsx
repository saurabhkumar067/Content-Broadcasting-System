/**
 * Input.jsx  –  Form field primitives
 *
 * All three exports (Input, Textarea, Select) are wrapped with
 * React.forwardRef() so that react-hook-form's register() — which returns a
 * ref callback alongside name/onChange/onBlur — can correctly attach to the
 * underlying DOM element.
 *
 * ─── Why forwardRef is required here ─────────────────────────────────────────
 *
 * react-hook-form's register() returns:
 *   { name, ref, onChange, onBlur }
 *
 * When you do  <Input {...register('email')} />  that spreads `ref` as a prop
 * onto the Input component.  React treats `ref` specially — it is NOT passed
 * through the normal props channel for plain function components.  Instead
 * React tries to attach it to the component instance itself, which does not
 * exist for function components, so it:
 *
 *   1. Logs: "Function components cannot be given refs."
 *   2. Silently drops the ref — it is NEVER forwarded to the inner <input>.
 *
 * Consequences of the dropped ref:
 *   • RHF cannot call .focus() on an invalid field after form submit.
 *   • RHF cannot read .validity from the DOM element.
 *   • RHF's controller/register integration is partially broken silently.
 *
 * Fix: React.forwardRef(fn) accepts the ref as a second argument and lets us
 * pass it explicitly to the real DOM element with ref={ref}.
 *
 * ─── Secondary fix: label accessibility ──────────────────────────────────────
 *
 * The original label had no htmlFor attribute, so clicking the label text
 * did NOT move focus to the input — a basic a11y failure.
 *
 * register() provides a `name` string (e.g. "email", "title").  We use that
 * as the input's `id` and the label's `htmlFor`, linking them correctly.
 * Callers can override via an explicit `id` prop if needed.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

// ─── Shared style helpers ─────────────────────────────────────────────────────

const baseField = [
  'w-full bg-surface-800 border rounded-lg px-3.5 py-2.5 text-sm text-white',
  'placeholder:text-slate-500 transition-all duration-200',
  'focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500',
].join(' ');

function fieldBorder(error) {
  return error
    ? 'border-red-500/70'
    : 'border-surface-700 hover:border-surface-600';
}

function FieldWrapper({ label, error, inputId, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-slate-400 uppercase tracking-wider cursor-pointer"
        >
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
/**
 * Single-line text input.
 *
 * Usage with react-hook-form:
 *   <Input label="Email" error={errors.email?.message} {...register('email')} />
 *
 * The ref from register() flows through forwardRef → inner <input>, so RHF
 * can focus the field and read its validity state correctly.
 */
const Input = forwardRef(function Input(
  { label, error, className = '', id, ...props },
  ref,
) {
  // useId() generates a stable unique id if the caller doesn't supply one.
  // register() passes `name`, so `props.name` will usually be available and
  // we prefer it over a generated id for readability in the DOM.
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;

  return (
    <FieldWrapper label={label} error={error} inputId={inputId}>
      <input
        ref={ref}           /* ← the forwarded ref reaches the real DOM node */
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(baseField, fieldBorder(error), className)}
        {...props}
      />
    </FieldWrapper>
  );
});

Input.displayName = 'Input';
export default Input;

// ─── Textarea ─────────────────────────────────────────────────────────────────
/**
 * Multi-line text area.  Same forwardRef treatment as Input.
 *
 * Usage:
 *   <Textarea label="Reason" error={errors.reason?.message} {...register('reason')} />
 */
export const Textarea = forwardRef(function Textarea(
  { label, error, className = '', id, rows = 4, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;

  return (
    <FieldWrapper label={label} error={error} inputId={inputId}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(baseField, fieldBorder(error), 'resize-none', className)}
        {...props}
      />
    </FieldWrapper>
  );
});

Textarea.displayName = 'Textarea';

// ─── Select ───────────────────────────────────────────────────────────────────
/**
 * Dropdown select.  Same forwardRef treatment as Input.
 *
 * Usage:
 *   <Select label="Subject" error={errors.subject?.message} {...register('subject')}>
 *     <option value="">Choose…</option>
 *     …
 *   </Select>
 */
export const Select = forwardRef(function Select(
  { label, error, className = '', id, children, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;

  return (
    <FieldWrapper label={label} error={error} inputId={inputId}>
      <select
        ref={ref}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(
          baseField,
          fieldBorder(error),
          // Native select arrow needs extra right padding on some browsers
          'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3E%3Cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3E%3C/svg%3E")] bg-[right_0.75rem_center] bg-[length:1.25rem] pr-10',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
});

Select.displayName = 'Select';
