import { createContext, use } from 'react';

export type ExternalContentChoices = { maps: boolean; verification: boolean };

export const essentialOnly: ExternalContentChoices = { maps: false, verification: false };

export const CookiePreferencesContext = createContext<{
  allow: (service: keyof ExternalContentChoices) => void;
  choices: ExternalContentChoices;
  openSettings: () => void;
}>({
  allow: () => undefined,
  choices: essentialOnly,
  openSettings: () => undefined,
});

export const useCookiePreferences = () => use(CookiePreferencesContext);
