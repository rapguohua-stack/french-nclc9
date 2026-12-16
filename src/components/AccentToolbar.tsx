"use client";

import React from "react";

const FRENCH_ACCENTS = [
  "é",
  "è",
  "ê",
  "ë",
  "à",
  "â",
  "ç",
  "ù",
  "û",
  "ô",
  "î",
  "ï",
  "œ",
];

interface AccentToolbarProps {
  onInsert: (char: string) => void;
  className?: string;
}

export function AccentToolbar({ onInsert, className = "" }: AccentToolbarProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-2 ${className}`}
      aria-label="法语重音符号快捷输入栏"
    >
      <span className="mr-1 text-[11px] font-medium text-slate-500">
        重音快捷插入:
      </span>
      {FRENCH_ACCENTS.map((ch) => (
        <button
          key={ch}
          type="button"
          onMouseDown={(e) => {
            // Prevent stealing focus from input/textarea on desktop
            e.preventDefault();
          }}
          onClick={() => onInsert(ch)}
          className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 active:scale-95"
        >
          {ch}
        </button>
      ))}
    </div>
  );
}

/**
 * Helper to insert a character at the current cursor selection of an input/textarea
 */
export function insertAtCursor(
  el: HTMLInputElement | HTMLTextAreaElement | null,
  currentValue: string,
  char: string,
  setValue: (next: string) => void
) {
  if (!el) {
    setValue(currentValue + char);
    return;
  }
  const start = el.selectionStart ?? currentValue.length;
  const end = el.selectionEnd ?? currentValue.length;
  const next =
    currentValue.slice(0, start) + char + currentValue.slice(end);
  setValue(next);
  requestAnimationFrame(() => {
    el.focus();
    const pos = start + char.length;
    el.setSelectionRange(pos, pos);
  });
}
