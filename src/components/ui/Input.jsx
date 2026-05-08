import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';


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

const Input = forwardRef(function Input(
  { label, error, className = '', id, ...props },
  ref,
) {

  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;

  return (
    <FieldWrapper label={label} error={error} inputId={inputId}>
      <input
        ref={ref}           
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
