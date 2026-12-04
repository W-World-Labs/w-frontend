import type { HTMLAttributes, ReactNode } from 'react';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
  children: ReactNode;
};

export function StatusBadge({
  tone = 'neutral',
  className = '',
  ...props
}: StatusBadgeProps) {
  return (
    <span className={`badge ${className}`.trim()} data-tone={tone} {...props} />
  );
}
