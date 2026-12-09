import apiErrors from './api-errors.en-GB.json';
import translation from './en-GB.json';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const defaultLanguage = 'en-GB';

i18n.on('languageChanged', language => {
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
});

void i18n.use(initReactI18next).init({
  fallbackLng: defaultLanguage,
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: defaultLanguage,
  resources: { [defaultLanguage]: { apiErrors, translation } },
  supportedLngs: [defaultLanguage],
});

export default i18n;
