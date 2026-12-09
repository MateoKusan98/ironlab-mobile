import React from 'react';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../components/ui/Button';
import { useAuthStore } from '../../../stores/auth.store';
import { styles } from './profileSetup.styles';

export const IntroStep: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.introContainer, { paddingTop: insets.top + 20 }]}>
      <View style={styles.stepsHeader}>
        <View style={styles.stepItem}>
          <View style={[styles.dot, styles.dotActive]}><View style={styles.innerDot} /></View>
          <Text style={[styles.stepText, styles.stepTextActive]}>{t('setup.assessment')}</Text>
        </View>
        <View style={styles.stepLine} />
        <View style={styles.stepItem}><View style={styles.dot} /><Text style={styles.stepText}>{t('setup.personalInfo')}</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.stepItem}><View style={styles.dot} /><Text style={styles.stepText}>{t('setup.choosePlan')}</Text></View>
      </View>
      <View style={styles.introCenter}>
        <View style={styles.logoBase}>
          <View style={styles.logoBaseV} />
          <View style={styles.logoBaseH} />
        </View>
        <Text style={styles.title}>{t('setup.setupTitle')}</Text>
        <Text style={styles.subtitle}>{t('setup.setupSubtitle')}</Text>
      </View>
      <View style={styles.introFooter}>
        <Button
          label={t('setup.readyBtn')}
          onPress={onReady}
          variant="solid"
          color="brand"
          size="lg"
          style={styles.introPrimaryBtn}
        />
        <Button
          label={t('setup.logoutDemo')}
          onPress={() => useAuthStore.getState().logout()}
          variant="ghost"
          color="brand"
        />
      </View>
    </View>
  );
};
