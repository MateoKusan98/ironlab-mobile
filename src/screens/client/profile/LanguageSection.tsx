import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../../stores/settings.store';
import { usersService } from '../../../services/users.service';
import { LANGUAGES, LanguageCode } from '../../../i18n';
import { theme, palette } from '../../../theme';
import { cardStyles } from './profileCard.styles';

export const LanguageSection: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage } = useSettingsStore();

  const changeLanguage = async (code: LanguageCode) => {
    setLanguage(code);
    try {
      await usersService.updateProfile({ preferredLanguage: code });
    } catch {}
  };

  return (
    <View style={cardStyles.section}>
      <Text style={cardStyles.sectionLabel}>{t('profile.language').toUpperCase()}</Text>
      <Text style={cardStyles.sectionSub}>{t('profile.languageSub')}</Text>
      <View style={styles.langGrid}>
        {LANGUAGES.map((lang) => {
          const active = language === lang.code;
          return (
            <TouchableOpacity
              accessibilityRole="button"
              key={lang.code}
              style={[styles.langBtn, active && styles.langBtnActive]}
              onPress={() => changeLanguage(lang.code)}
            >
              <Text style={[styles.langCode, active && styles.langCodeActive]}>{lang.code.toUpperCase()}</Text>
              <Text style={[styles.langLabel, active && styles.langLabelActive]}>{lang.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: theme.glass.fillStrong,
    borderWidth: 1,
    borderColor: palette.gray[600],
  },
  langBtnActive: {
    backgroundColor: palette.brand[600],
    borderColor: palette.brand[500],
  },
  langCode: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.gray[500] },
  langCodeActive: { color: palette.brand[400] },
  langLabel: { fontSize: 13, fontWeight: '600', color: palette.gray[300] },
  langLabelActive: { color: palette.white },
});
