import React from 'react';
import { StyleSheet, StyleProp, Text, TextStyle, View } from 'react-native';
import type { Icon, IconWeight } from 'phosphor-react-native';
import { palette } from '../../theme';

interface Props {
  icon: Icon;
  /** The text style the glyph used to be drawn with: its fontSize becomes the size, its color the colour. */
  style?: StyleProp<TextStyle>;
  size?: number;
  color?: string;
  weight?: IconWeight;
}

const DEFAULT_SIZE = 16;

/**
 * A Phosphor icon where a text glyph used to be (✕, ✓, ⚙️, 🔍 …).
 *
 * 2026-12 the app dropped emoji and Unicode glyphs as icons: they render in the
 * platform's emoji font, differ between iOS and Android, and never matched the
 * glass look. Taking size and colour from the old Text style lets every glyph be
 * swapped in place without re-tuning each screen.
 */
export const InlineIcon: React.FC<Props> = ({ icon: IconComponent, style, size, color, weight = 'bold' }) => {
  const flat = StyleSheet.flatten(style) ?? {};
  const resolvedColor = color ?? (typeof flat.color === 'string' ? flat.color : palette.gray[300]);
  return <IconComponent size={size ?? flat.fontSize ?? DEFAULT_SIZE} color={resolvedColor} weight={weight} />;
};

interface IconTextProps extends Omit<Props, 'size'> {
  children: React.ReactNode;
  numberOfLines?: number;
}

/** Space between the icon and its label — matches the old "emoji + space" rhythm. */
const ICON_TEXT_GAP = 5;

/**
 * An icon followed by text, both styled by one text style: the drop-in for
 * `<Text>🏆 {label}</Text>`. Not an icon nested inside <Text> — inline views in
 * text sit off the baseline on Android.
 */
export const IconText: React.FC<IconTextProps> = ({ icon, style, color, weight = 'fill', children, numberOfLines }) => {
  const flat = StyleSheet.flatten(style) ?? {};
  return (
    <View style={iconTextStyles.row}>
      <InlineIcon icon={icon} style={style} color={color} weight={weight} size={flat.fontSize ?? DEFAULT_SIZE} />
      <Text style={style} numberOfLines={numberOfLines}>{children}</Text>
    </View>
  );
};

const iconTextStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: ICON_TEXT_GAP },
});
