import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import type { Icon } from 'phosphor-react-native';
import { theme, palette } from '../../theme';

interface Props {
  icon: Icon;
  onPress: () => void;
  accessibilityLabel: string;
  /** Brand-coloured glyph for the screen's primary action (e.g. "new post"). */
  primary?: boolean;
}

const BUTTON_SIZE = 38;
const ICON_SIZE = 20;
/** Header buttons are small; this brings the touch target up to ~44pt. */
const HIT_SLOP = { top: 4, bottom: 4, left: 4, right: 4 };

/** Round glass button for header actions — the one shape every screen header uses. */
export const GlassIconButton: React.FC<Props> = ({ icon: IconComponent, onPress, accessibilityLabel, primary = false }) => (
  <TouchableOpacity
    style={styles.button}
    onPress={onPress}
    hitSlop={HIT_SLOP}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
  >
    <IconComponent size={ICON_SIZE} weight="bold" color={primary ? palette.brand[400] : palette.gray[200]} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.glass.fill,
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
});
