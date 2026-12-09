import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { ForkKnife } from 'phosphor-react-native';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { useAuthStore } from '../../../stores/auth.store';
import { styles } from './nutritionSetup.styles';

const ENTRANCE_MS = 700;
const ENTRANCE_OFFSET_Y = 30;

export const IntroStep: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const user = useAuthStore((s) => s.user);
  const [fade] = useState(() => new Animated.Value(0));
  const [slide] = useState(() => new Animated.Value(ENTRANCE_OFFSET_Y));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: ENTRANCE_MS, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: ENTRANCE_MS, useNativeDriver: true }),
    ]).start();
  }, [fade, slide]);

  return (
    <View style={styles.introStep}>
      <View style={styles.introHero}>
        <View style={styles.introGlowRing} />
        <InlineIcon icon={ForkKnife} style={styles.introHeroEmoji} />
      </View>
      <Animated.View style={[styles.introBottom, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <Text style={styles.introHeading}>
          {t('nutritionSetup.introGreeting', { name: user?.name?.split(' ')[0] || 'there' })}
        </Text>
        <TouchableOpacity accessibilityRole="button" style={styles.introYesBtn} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.introYesBtnText}>{t('nutritionSetup.yesStart')}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" style={styles.introNoBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.introNoBtnText}>{t('common.no')}</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};
