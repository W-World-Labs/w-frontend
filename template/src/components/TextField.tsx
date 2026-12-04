import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id?: string;
  label: string;
  hideLabel?: boolean;
  leadingIcon?: ReactNode;
  hint?: string;
  error?: string;
};

export function TextField({
  id,
  label,
  hideLabel = false,
  leadingIcon,
  hint,
  error,
  className,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');
  const controlClass = [
    'text-field__control',
    leadingIcon ? 'text-field__control--with-icon' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="text-field">
      <label
        className={hideLabel ? 'sr-only' : 'text-field__label'}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className="text-field__input-wrap">
        {leadingIcon && (
          <span aria-hidden="true" className="text-field__icon">
            {leadingIcon}
          </span>
        )}
        <input
          className={controlClass}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          {...inputProps}
        />
      </div>
      {hint && (
        <p className="text-field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="text-field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
