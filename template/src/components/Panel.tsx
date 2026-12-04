import type { HTMLAttributes, ReactNode } from 'react';

type PanelVariant = 'default' | 'elevated' | 'inset';

type PanelProps = HTMLAttributes<HTMLElement> & {
  title?: string;
  description?: string;
  actions?: ReactNode;
  variant?: PanelVariant;
  children: ReactNode;
};

export function Panel({
  title,
  description,
  actions,
  variant = 'default',
  children,
  className = '',
  ...props
}: PanelProps) {
  const variantClass = variant === 'default' ? '' : `panel--${variant}`;

  return (
    <section className={`panel ${variantClass} ${className}`.trim()} {...props}>
      {(title || description || actions) && (
        <header className="panel__header">
          <div className="panel__header-copy">
            {title && <h2>{title}</h2>}
            {description && <p className="text-muted">{description}</p>}
          </div>
          {actions && <div className="panel__header-actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
