import type { KeyboardEvent } from 'react';

export type SegmentedOption<Key extends string> = {
  id: Key;
  label: string;
};

type SegmentedControlProps<Key extends string> = {
  id: string;
  label: string;
  items: readonly SegmentedOption<Key>[];
  value: Key;
  onChange: (value: Key) => void;
};

export function SegmentedControl<Key extends string>({
  id,
  label,
  items,
  value,
  onChange,
}: SegmentedControlProps<Key>) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = items.findIndex((item) => item.id === value);
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % items.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + items.length) % items.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = items.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextItem = items[nextIndex];
    if (nextItem) {
      onChange(nextItem.id);
      document.getElementById(`${id}-${nextItem.id}`)?.focus();
    }
  }

  return (
    <div aria-label={label} className="segmented" role="radiogroup">
      {items.map((item) => {
        const checked = value === item.id;
        return (
          <button
            aria-checked={checked}
            className="segmented__item"
            id={`${id}-${item.id}`}
            key={item.id}
            onClick={() => onChange(item.id)}
            onKeyDown={handleKeyDown}
            role="radio"
            tabIndex={checked ? 0 : -1}
            type="button"
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
