import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { palette } from '../../theme';

/** Anything with a display name and maybe a photo: the signed-in user, a post author, a chat partner. */
export interface AvatarPerson {
  name?: string | null;
  avatar?: string | null;
}

interface Props {
  user: AvatarPerson | null | undefined;
  size?: number;
}

/** Initials scale with the circle so they read the same at 32px and at 80px. */
const INITIALS_FONT_RATIO = 0.38;

/** "Mateo Kusan" → "MK"; one name → one letter; no name → "?". */
export function initialsOf(name: string | null | undefined): string {
  const initials = (name ?? '').split(' ').filter(Boolean).map((part) => part[0]).join('').toUpperCase().slice(0, 2);
  return initials || '?';
}

export const UserAvatar: React.FC<Props> = ({ user, size = 40 }) => {
  const radius = size / 2;

  if (user?.avatar) {
    return (
      <Image
        source={{ uri: user.avatar }}
        style={{ width: size, height: size, borderRadius: radius }}
      />
    );
  }

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: radius }]}>
      <Text style={[styles.text, { fontSize: size * INITIALS_FONT_RATIO }]}>{initialsOf(user?.name)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', backgroundColor: palette.brand[600] },
  text: { color: palette.white, fontWeight: '700', letterSpacing: 0.5 },
});
