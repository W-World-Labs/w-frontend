import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type CalloutTone = 'info' | 'success' | 'warning' | 'danger';

const toneIcons: Record<CalloutTone, IconName> = {
  info: 'info',
  success: 'check',
  warning: 'sparkles',
  danger: 'x',
};

type CalloutProps = {
  tone?: CalloutTone;
  title?: string;
  children: ReactNode;
};

export function Callout({ tone = 'info', title, children }: CalloutProps) {
  return (
    <div className="callout" data-tone={tone} role="note">
      <span aria-hidden="true" className="callout__icon">
        <Icon name={toneIcons[tone]} />
      </span>
      <div className="callout__body">
        {title && <strong className="callout__title">{title}</strong>}
        <p className="callout__text">{children}</p>
      </div>
    </div>
  );
}
