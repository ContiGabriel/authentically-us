import useMediaQuery from '@mui/material/useMediaQuery';
import { createContext, use, useLayoutEffect, useState, type ReactNode } from 'react';

const motionKey = 'authentically-us-pause-rotation';
const textKey = 'authentically-us-larger-text';
const PreferencesContext = createContext<{
  largerText: boolean;
  paused: boolean;
  setLargerText: (value: boolean) => void;
  setPaused: (value: boolean) => void;
  systemReduced: boolean;
}>({
  largerText: false,
  paused: false,
  setLargerText: () => undefined,
  setPaused: () => undefined,
  systemReduced: false,
});

const readPreference = (key: string) => {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
};

const savePreference = (key: string, value: boolean) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // The preference still applies for this visit if storage is unavailable.
  }
};

export const AccessibilityPreferences = ({ children }: { children: ReactNode }) => {
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [requestedPause, setRequestedPause] = useState(() => readPreference(motionKey));
  const [largerText, setLargerText] = useState(() => readPreference(textKey));
  const paused = requestedPause || systemReduced;
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-larger-text', largerText);
    document.documentElement.toggleAttribute('data-reduce-motion', paused);
    return () => {
      document.documentElement.removeAttribute('data-larger-text');
      document.documentElement.removeAttribute('data-reduce-motion');
    };
  }, [largerText, paused]);
  const setPaused = (value: boolean) => {
    setRequestedPause(value);
    savePreference(motionKey, value);
  };
  const updateLargerText = (value: boolean) => {
    setLargerText(value);
    savePreference(textKey, value);
  };
  return (
    <PreferencesContext
      value={{ largerText, paused, setLargerText: updateLargerText, setPaused, systemReduced }}
    >
      {children}
    </PreferencesContext>
  );
};

export const useAccessibilityPreferences = () => use(PreferencesContext);
