import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Check, Sparkle, Copy, ShareNetwork } from 'phosphor-react-native';
import { Card } from '../../../components/ui';
import { palette } from '../../../theme';
import { CAPTION_STYLES, ShareCaptions } from './useShareCaptions';
import { styles } from './summary.styles';

type Props = {
  share: ShareCaptions;
  /** Whether the story-image share applies (native module present, strength session with sets). */
  canShareImage: boolean;
  onOpenImageShare: () => void;
};

/** "Share to socials": the story image, and AI captions to copy or share. */
export const ShareCaptionCard: React.FC<Props> = ({ share, canShareImage, onOpenImageShare }) => {
  const { captions } = share;
  const { t } = useTranslation();
  return (
    <Card style={styles.cardSpacing}>
      <Text style={styles.cardLabel}>SHARE TO SOCIALS</Text>

      {canShareImage && (
        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.shareGenBtn, styles.shareImageBtn]}
          onPress={onOpenImageShare}
        >
          <ShareNetwork size={18} weight="bold" color={palette.white} />
          <Text style={styles.shareGenText}>{t('shareCard.open', { defaultValue: 'Share as story image' })}</Text>
        </TouchableOpacity>
      )}

      {!captions && !share.captionLoading && (
        <>
          <Text style={styles.shareHint}>
            Turn this workout into a ready-to-post caption for TikTok, Instagram & more.
          </Text>
          <TouchableOpacity accessibilityRole="button" style={styles.shareGenBtn} onPress={() => share.generateCaptions(share.captionLang)}>
            <Sparkle size={18} weight="fill" color={palette.white} />
            <Text style={styles.shareGenText}>Generate caption</Text>
          </TouchableOpacity>
        </>
      )}

      {share.captionLoading && (
        <View style={styles.shareLoading}>
          <ActivityIndicator color={palette.brand[400]} />
          <Text style={styles.shareHint}>Writing your caption…</Text>
        </View>
      )}

      {captions && !share.captionLoading && (
        <>
          {/* Style tabs */}
          <View style={styles.styleTabs}>
            {CAPTION_STYLES.map((s) => {
              const empty = !captions[s.key]?.trim();
              return (
                <TouchableOpacity
                  accessibilityRole="button"
                  key={s.key}
                  disabled={empty}
                  style={[
                    styles.styleTab,
                    share.captionStyle === s.key && styles.styleTabActive,
                    empty && styles.styleTabDisabled,
                  ]}
                  onPress={() => share.setCaptionStyle(s.key)}
                >
                  <Text style={[styles.styleTabText, share.captionStyle === s.key && styles.styleTabTextActive]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.captionBox}>
            <Text style={styles.captionText}>{share.currentCaption}</Text>
          </View>

          {/* Language toggle (only when app isn't already English) */}
          {share.showLangToggle && (
            <View style={styles.langToggle}>
              {[{ code: 'en', label: 'EN' }, { code: share.localLang.code, label: share.localLang.label }].map((l) => (
                <TouchableOpacity
                  accessibilityRole="button"
                  key={l.code}
                  style={[styles.langBtn, share.captionLang === l.code && styles.langBtnActive]}
                  onPress={() => share.captionLang !== l.code && share.generateCaptions(l.code)}
                >
                  <Text style={[styles.langBtnText, share.captionLang === l.code && styles.langBtnTextActive]}>
                    {l.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Copy / Share */}
          <View style={styles.shareActions}>
            <TouchableOpacity
              style={[styles.shareActionBtn, styles.copyBtn]}
              onPress={share.copyCaption}
              accessibilityRole="button"
              accessibilityLabel={t('a11y.copySummary', { defaultValue: 'Copy session summary' })}
            >
              {share.copied ? <Check size={16} weight="bold" color={palette.brand[400]} /> : <Copy size={16} weight="bold" color={palette.gray[200]} />}
              <Text style={[styles.shareActionText, share.copied && { color: palette.brand[400] }]}>
                {share.copied ? 'Copied!' : 'Copy'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={[styles.shareActionBtn, styles.shareSheetBtn]} onPress={share.shareCaption}>
              <ShareNetwork size={16} weight="bold" color={palette.white} />
              <Text style={[styles.shareActionText, { color: palette.white }]}>Share</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity accessibilityRole="button" onPress={() => share.generateCaptions(share.captionLang)}>
            <Text style={styles.regenLink}>↻ Regenerate</Text>
          </TouchableOpacity>
        </>
      )}
    </Card>
  );
};
