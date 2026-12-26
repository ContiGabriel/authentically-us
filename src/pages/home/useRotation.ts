import { useAccessibilityPreferences } from '../../theme/AccessibilityPreferences';
import { useEffect, useState } from 'react';

export const useRotation = (count: number, interval: number) => {
  const { paused: reducedMotion } = useAccessibilityPreferences();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (hovered || paused || reducedMotion || count < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % count);
    }, interval);
    return () => window.clearInterval(timer);
  }, [count, hovered, interval, paused, reducedMotion]);
  return { index, reducedMotion, setHovered, setPaused };
};
