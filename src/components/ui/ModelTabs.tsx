"use client";

import { useRef, type KeyboardEvent } from "react";

type ModelTabsProps = {
  label: string;
  items: { id: string; name: string }[];
  active: number;
  onChange: (index: number) => void;
  /** Builds the id of the tab panel each tab controls. */
  panelId: string;
  className?: string;
};

/** Pill tabs (active = accent) with arrow-key / Home / End navigation. */
export default function ModelTabs({ label, items, active, onChange, panelId, className = "" }: ModelTabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = items.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`no-scrollbar flex gap-2 overflow-x-auto ${className}`}
    >
      {items.map((item, i) => {
        const selected = i === active;
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={(e) => {
              onChange(i);
              // On mobile the row scrolls: bring a half-hidden tab fully into view.
              e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
            }}
            className={`h-11 shrink-0 rounded-full px-5 text-[15px] font-medium whitespace-nowrap ${
              selected ? "bg-accent text-ink" : "border border-line text-ink-soft hover:text-ink"
            }`}
          >
            {item.name}
          </button>
        );
      })}
    </div>
  );
}
