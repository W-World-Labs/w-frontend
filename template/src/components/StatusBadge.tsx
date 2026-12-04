import type { HTMLAttributes, ReactNode } from 'react';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
  dot?: boolean;
  children: ReactNode;
};

export function StatusBadge({
  tone = 'neutral',
  dot = true,
  className = '',
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span className={`badge ${className}`.trim()} data-tone={tone} {...props}>
      {dot && <span aria-hidden="true" className="badge__dot" />}
      <span>{children}</span>
    </span>
  );
}
