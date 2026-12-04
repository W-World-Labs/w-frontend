import type { KeyboardEvent } from 'react';

export type TabOption<Key extends string> = { id: Key; label: string };

type TabBarProps<Key extends string> = {
  id: string;
  label: string;
  items: readonly TabOption<Key>[];
  selected: Key;
  onSelect: (key: Key) => void;
};

export function TabBar<Key extends string>({
  id,
  label,
  items,
  selected,
  onSelect,
}: TabBarProps<Key>) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = items.findIndex((item) => item.id === selected);
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % items.length;
        break;
      case 'ArrowLeft':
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
      onSelect(nextItem.id);
      document.getElementById(`${id}-${nextItem.id}`)?.focus();
    }
  }

  return (
    <div aria-label={label} className="tab-list" role="tablist">
      {items.map((item) => (
        <button
          aria-controls={`${id}-panel`}
          aria-selected={selected === item.id}
          className="tab-button"
          id={`${id}-${item.id}`}
          key={item.id}
          onClick={() => onSelect(item.id)}
          onKeyDown={handleKeyDown}
          role="tab"
          tabIndex={selected === item.id ? 0 : -1}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
