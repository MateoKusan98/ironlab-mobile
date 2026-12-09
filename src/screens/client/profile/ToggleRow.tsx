import React from 'react';
import { View, Text, Switch, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import type { Icon, IconWeight } from 'phosphor-react-native';
import { palette } from '../../../theme';

type Props = {
  icon: Icon;
  iconWeight?: IconWeight;
  title: string;
  sub: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

/** One labelled on/off setting: icon, title + explanation, and the switch. */
export const ToggleRow: React.FC<Props> = ({ icon: IconCmp, iconWeight = 'bold', title, sub, value, onValueChange, style }) => (
  <View style={[styles.toggleRow, style]}>
    <View style={styles.toggleLeft}>
      <IconCmp size={22} weight={iconWeight} color={palette.brand[400]} />
      <View style={styles.textWrap}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.toggleSub}>{sub}</Text>
      </View>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: palette.gray[700], true: palette.brand[600] }}
      thumbColor={value ? palette.brand[400] : palette.gray[400]}
      style={styles.switch}
    />
  </View>
);

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, flex: 1, marginRight: 12 },
  textWrap: { flex: 1 },
  toggleTitle: { fontSize: 14, fontWeight: '700', color: palette.gray[100] },
  toggleSub: { fontSize: 11, color: palette.gray[400], marginTop: 2, lineHeight: 16 },
  switch: { marginTop: 2 },
});
