import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { Icon } from 'phosphor-react-native';
import { theme, palette, alpha } from '../../theme';

interface Props {
  icon: Icon;
  /** Accent colour of the glyph; the tile picks up a faint tint of it. */
  color?: string;
  /** Tile edge length. The glyph is ~half of it. */
  size?: number;
  /** Dimmed, for locked / not-yet-earned states. */
  muted?: boolean;
}

/** Glyph-to-tile ratio: half the tile reads as an icon, not a picture. */
const GLYPH_RATIO = 0.5;
/** Tint strength behind the glyph — enough to colour-code, not enough to compete with the glyph. */
const TINT_OPACITY = 0.12;

/**
 * An icon on a small glass tile: the replacement for the emoji that used to stand
 * in for icons (badges, setup options, metric cards). Duotone so the glyph has
 * the same layered, lit look as the glass around it.
 */
export const GlassIcon: React.FC<Props> = ({ icon: IconComponent, color = palette.brand[400], size = 40, muted = false }) => {
  const tint = muted ? palette.gray[500] : color;
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: alpha(tint, TINT_OPACITY) },
      ]}
    >
      <IconComponent size={size * GLYPH_RATIO} color={tint} weight="duotone" />
    </View>
  );
};

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.glass.border,
    borderTopColor: theme.glass.borderTop,
  },
});
