import { useRef } from 'react';
import type { TouchEvent } from 'react';

import type { GuideMode } from './GuideModeSwitch';

const MODES: GuideMode[] = ['plan', 'track', 'review'];

// A swipe is a quick, mostly sideways move of at least this far
const MIN_DISTANCE = 70;
const MAX_DURATION = 800;

// Touches that start here belong to the control under the finger
const OWN_GESTURES =
  'input, textarea, select, [role="slider"], [contenteditable="true"]';

type Start = { x: number; y: number; time: number };

function scrollsSideways(target: Element, root: Element) {
  for (
    let node: Element | null = target;
    node && node !== root;
    node = node.parentElement
  ) {
    if (node.scrollWidth > node.clientWidth) {
      const { overflowX } = getComputedStyle(node);
      if (overflowX === 'auto' || overflowX === 'scroll') return true;
    }
  }
  return false;
}

/**
 * Touch handlers for switching Hub's mode by swiping: left for the next
 * mode, right for the one before
 */
export function useModeSwipe(
  mode: GuideMode,
  onChange: (mode: GuideMode) => void,
) {
  const start = useRef<Start | null>(null);

  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    start.current = null;
    const target = event.target;
    const root = event.currentTarget;
    if (event.touches.length !== 1 || !(target instanceof Element)) return;
    // Popovers render elsewhere in the page but bubble here through React
    if (!root.contains(target)) return;
    if (target.closest(OWN_GESTURES) || scrollsSideways(target, root)) return;
    const touch = event.touches[0];
    start.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    if (!from || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - from.x;
    const dy = touch.clientY - from.y;
    if (
      Math.abs(dx) < MIN_DISTANCE ||
      Math.abs(dx) < Math.abs(dy) * 2 ||
      Date.now() - from.time > MAX_DURATION
    ) {
      return;
    }
    const next = MODES.indexOf(mode) + (dx < 0 ? 1 : -1);
    if (next >= 0 && next < MODES.length) {
      onChange(MODES[next]);
    }
  };

  const onTouchCancel = () => {
    start.current = null;
  };

  return { onTouchStart, onTouchEnd, onTouchCancel };
}
