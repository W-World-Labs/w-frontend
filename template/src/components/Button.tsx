import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingLabel?: string;
};

export function Button({
  className = '',
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingLabel,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const sizeClass = size === 'md' ? '' : `button--${size}`;

  return (
    <button
      className={`button button--${variant} ${sizeClass} ${className}`.trim()}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      type={type}
      {...props}
    >
      {loading && <span aria-hidden="true" className="button__spinner" />}
      <span className="button__content">
        {loading ? (loadingLabel ?? children) : children}
      </span>
    </button>
  );
}
