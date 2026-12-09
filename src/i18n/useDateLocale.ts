import { useSettingsStore } from '../stores/settings.store';
import { LANGUAGE_LOCALES } from './index';

/**
 * The Intl locale dates should be formatted in, following the app language the
 * athlete picked (not the phone's), and re-rendering when they change it.
 *
 * Lives outside i18n/index because the settings store imports that file.
 */
export function useDateLocale(): string {
  const language = useSettingsStore((s) => s.language);
  return LANGUAGE_LOCALES[language] ?? 'en-US';
}
