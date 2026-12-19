'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  maxChars?: number;
  currentLength?: number;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, maxChars, currentLength, id, className, ...props }, ref) => {
    const fieldId = id || label.toLowerCase().replace(/\s+/g, '-');
    const nearLimit = maxChars && currentLength && currentLength > maxChars * 0.9;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={fieldId} className="text-sm font-medium text-ink">
            {label}
          </label>
          {maxChars != null && currentLength != null && (
            <span className={`text-xs ${nearLimit ? 'text-warning' : 'text-muted'}`}>
              {currentLength}/{maxChars}
            </span>
          )}
        </div>
        <textarea
          ref={ref}
          id={fieldId}
          className={`input-field resize-none ${error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''} ${className || ''}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          {...props}
        />
        {error && (
          <p id={`${fieldId}-error`} className="text-xs text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);
TextArea.displayName = 'TextArea';
