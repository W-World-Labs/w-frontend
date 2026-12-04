import type { HTMLAttributes, ReactNode } from 'react';

type PanelProps = HTMLAttributes<HTMLElement> & {
  title: string;
  description?: string;
  children: ReactNode;
};

export function Panel({
  title,
  description,
  children,
  className = '',
  ...props
}: PanelProps) {
  return (
    <section className={`panel ${className}`.trim()} {...props}>
      <header className="panel__header">
        <h2>{title}</h2>
        {description && <p className="text-muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}
