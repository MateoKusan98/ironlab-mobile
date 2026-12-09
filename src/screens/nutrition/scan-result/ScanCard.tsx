import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Card } from '../../../components/ui';
import { CARD_BG, CARD_BORDER, styles } from './scanResult.styles';

/** The one card look every section of the scan report shares. */
export const ScanCard: React.FC<{ style?: StyleProp<ViewStyle>; children: React.ReactNode }> = ({ style, children }) => (
  <Card background={CARD_BG} borderColor={CARD_BORDER} radius={20} padding={20} style={[styles.cardSpacing, style]}>
    {children}
  </Card>
);
