import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MinusCircle, PlusCircle } from 'phosphor-react-native';
import { InlineIcon } from '../../../components/ui/InlineIcon';
import { styles } from './nutritionSetup.styles';

// The ± icons are small; the slop keeps them tappable with a sweaty thumb.
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

type Props = {
  value: string | number;
  onDecrease: () => void;
  onIncrease: () => void;
  decreaseLabel: string;
  increaseLabel: string;
};

export const Stepper: React.FC<Props> = ({ value, onDecrease, onIncrease, decreaseLabel, increaseLabel }) => (
  <View style={styles.stepperRow}>
    <TouchableOpacity
      style={styles.stepBtn}
      onPress={onDecrease}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={decreaseLabel}
    >
      <InlineIcon icon={MinusCircle} style={styles.stepBtnText} />
    </TouchableOpacity>
    <Text style={styles.caloriesValue}>{value}</Text>
    <TouchableOpacity
      style={styles.stepBtn}
      onPress={onIncrease}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={increaseLabel}
    >
      <InlineIcon icon={PlusCircle} style={styles.stepBtnText} />
    </TouchableOpacity>
  </View>
);
