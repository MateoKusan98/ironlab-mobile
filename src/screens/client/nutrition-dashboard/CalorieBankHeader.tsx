import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Coins } from 'phosphor-react-native';
import { palette } from '../../../theme';

interface Props {
  /** Rolling 7-day surplus (+) or deficit (−), already capped by the server. */
  netBalance: number;
}

export const CalorieBankHeader: React.FC<Props> = ({ netBalance }) => {
  const { t } = useTranslation();
  const rounded = Math.round(netBalance);
  return (
    <View style={styles.section}>
      <Coins size={32} weight="fill" color={palette.brand[400]} style={{ marginBottom: 10 }} />
      <Text style={styles.value}>{rounded > 0 ? `+${rounded}` : rounded}</Text>
      <Text style={styles.label}>{t('nutrition.calorieBank')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    alignItems: 'center',
    marginBottom: 24,
  },
  value: {
    fontSize: 48,
    fontWeight: 'bold',
    color: palette.brand[500],
    letterSpacing: -1,
  },
  label: {
    fontSize: 14,
    color: palette.zinc[500],
    marginTop: 5,
  },
});
