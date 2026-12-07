import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CalendarDots } from 'phosphor-react-native';
import { palette } from '../../../theme';
import { aiCoachService } from '../../../services/ai-coach.service';

type Props = {
  onPress: () => void;
  /** The profile menu's own row styles, so the entry matches its neighbours. */
  styles: { menuItem: object; textWrap: object; menuText: object; sub: object };
};

/** "Your block" in the profile menu — rendered only for an athlete on strength engine v2. */
export const StrengthBlockMenuItem: React.FC<Props> = ({ onPress, styles }) => {
  const { t } = useTranslation();
  const [onV2, setOnV2] = useState(false);

  useEffect(() => {
    let alive = true;
    aiCoachService.getStrengthBlock()
      .then((b) => { if (alive) setOnV2(b != null); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!onV2) return null;
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.menuItem} onPress={onPress}>
      <CalendarDots size={20} weight="fill" color={palette.brand[400]} />
      <View style={styles.textWrap}>
        <Text style={styles.menuText}>{t('strengthBlock.menuTitle')}</Text>
        <Text style={styles.sub}>{t('strengthBlock.menuSub')}</Text>
      </View>
    </TouchableOpacity>
  );
};
