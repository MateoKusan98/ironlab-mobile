import { useState } from 'react';
import { Alert, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { aiCoachService } from '../../../services/ai-coach.service';
import { LANGUAGES } from '../../../i18n';

export type CaptionStyle = 'hype' | 'clean' | 'funny';
export const CAPTION_STYLES: { key: CaptionStyle; label: string }[] = [
  { key: 'hype', label: 'Hype' },
  { key: 'clean', label: 'Clean' },
  { key: 'funny', label: 'Funny' },
];

/** How long the Copy button reads "Copied!". */
const COPIED_FEEDBACK_MS = 1500;

/** AI-written social captions for this session, in three styles and EN or the app language. */
export function useShareCaptions(sessionId: string, context: { notes: string; mood: string }) {
  const { t, i18n } = useTranslation();
  // The app's current language and its English name (for the AI prompt). The
  // EN ⇄ local toggle only makes sense when the app isn't already in English.
  const localLang = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];
  const showLangToggle = localLang.code !== 'en';
  const aiNameFor = (code: string) => LANGUAGES.find((l) => l.code === code)?.aiName ?? 'English';

  const [captions, setCaptions] = useState<Record<CaptionStyle, string> | null>(null);
  const [captionLoading, setCaptionLoading] = useState(false);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>('hype');
  const [captionLang, setCaptionLang] = useState(i18n.language);
  const [copied, setCopied] = useState(false);

  const generateCaptions = async (langCode: string) => {
    setCaptionLang(langCode);
    setCaptionLoading(true);
    try {
      const result = await aiCoachService.generateShareCaption(sessionId, aiNameFor(langCode), {
        notes: context.notes.trim() || undefined,
        mood: context.mood,
      });
      setCaptions(result);
      // Land on the first style that actually came back with text.
      const first = CAPTION_STYLES.map((s) => s.key).find((k) => result[k]?.trim());
      if (first) setCaptionStyle(first);
    } catch {
      Alert.alert(t('common.error'), t('errors.serverError'));
    } finally {
      setCaptionLoading(false);
    }
  };

  const currentCaption = captions ? captions[captionStyle] ?? '' : '';

  const copyCaption = async () => {
    if (!currentCaption) return;
    await Clipboard.setStringAsync(currentCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
  };

  const shareCaption = async () => {
    if (!currentCaption) return;
    try {
      await Share.share({ message: currentCaption });
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return {
    localLang, showLangToggle, captions, captionLoading, captionStyle, setCaptionStyle, captionLang, copied,
    currentCaption, generateCaptions, copyCaption, shareCaption,
  };
}

export type ShareCaptions = ReturnType<typeof useShareCaptions>;
