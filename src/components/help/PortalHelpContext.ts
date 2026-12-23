import { createContext, use } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export const PortalHelpContext = createContext<{
  setTopic: Dispatch<SetStateAction<string | null>>;
  topic: string | null;
} | null>(null);

export const usePortalHelp = () => {
  const context = use(PortalHelpContext);
  if (!context) throw new Error('Portal help requires its provider.');
  return context;
};

export const helpDockMedia = '(min-width: 1200px) and (min-height: 540px)';
export const compactHelpDockMedia =
  '(min-width: 1200px) and (max-width: 1535px) and (min-height: 540px)';
