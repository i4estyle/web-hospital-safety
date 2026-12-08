import { defineBoot } from '#q-app';
import { createI18n } from 'vue-i18n';
import messages from '@/i18n';

export type MessageLanguages = keyof typeof messages;
export type MessageSchema = (typeof messages)['th-TH'];

const savedLocale = typeof localStorage !== 'undefined' ? localStorage.getItem('hs_locale') : null;
const initialLocale: MessageLanguages = savedLocale === 'en-US' ? 'en-US' : 'th-TH';

export const i18n = createI18n({
  locale: initialLocale,
  fallbackLocale: 'th-TH',
  legacy: false,
  messages,
});

export default defineBoot(({ app }) => {
  app.use(i18n);
});
