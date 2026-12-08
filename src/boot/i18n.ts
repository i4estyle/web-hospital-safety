import { defineBoot } from '#q-app';
import { createI18n } from 'vue-i18n';
import messages from '@/i18n';

export type MessageLanguages = keyof typeof messages;
export type MessageSchema = (typeof messages)['th-TH'];

export default defineBoot(({ app }) => {
  const savedLocale = localStorage.getItem('hs_locale');
  const initialLocale: MessageLanguages = savedLocale === 'en-US' ? 'en-US' : 'th-TH';

  const i18n = createI18n({
    locale: initialLocale,
    fallbackLocale: 'th-TH',
    legacy: false,
    messages,
  });

  app.use(i18n);
});
