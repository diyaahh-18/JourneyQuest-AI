import type { KeyboardEvent } from 'react';

/** Shared accessibility helpers */

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Keyboard activation for custom interactive elements */
export function onEnterOrSpace(e: KeyboardEvent, action: () => void): void {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    action();
  }
}

/** Tab button props for dashboard nav */
export function tabButtonA11y(selected: boolean, label: string) {
  return {
    role: 'tab' as const,
    'aria-selected': selected,
    'aria-label': label,
    tabIndex: selected ? 0 : -1,
  };
}
