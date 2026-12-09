import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Users, Lightbulb, Bug } from 'phosphor-react-native';
import { UserRole } from '@shared';
import { useAuthStore } from '../../../stores/auth.store';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { theme, palette } from '../../../theme';

const isAdmin = (role?: string | null) =>
  role === UserRole.ROLE_ADMIN || role === UserRole.ROLE_SUPER_ADMIN;

/** Admin-only shortcuts; renders nothing for everyone else. */
export const AdminLinks: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  if (!isAdmin(user?.role)) return null;

  return (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        style={styles.adminButton}
        onPress={() => navigation.navigate('AdminUsers')}
      >
        <Users size={18} weight="bold" color={palette.brand[300]} />
        <View style={styles.textWrap}>
          <Text style={styles.adminButtonText}>User Management</Text>
          <Text style={styles.adminButtonSub}>
            {user?.role === UserRole.ROLE_SUPER_ADMIN ? 'All users + token spend' : 'All users overview'}
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.adminButton, styles.stacked]}
        onPress={() => navigation.navigate('AdminIdeas')}
      >
        <Lightbulb size={18} weight="fill" color={palette.warning[300]} />
        <View style={styles.textWrap}>
          <Text style={[styles.adminButtonText, { color: palette.warning[300] }]}>Community Ideas</Text>
          <Text style={styles.adminButtonSub}>Review and acknowledge user submissions</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.adminButton, styles.stacked]}
        onPress={() => navigation.navigate('AdminLogs')}
      >
        <Bug size={18} weight="fill" color={palette.error[300]} />
        <View style={styles.textWrap}>
          <Text style={[styles.adminButtonText, { color: palette.error[300] }]}>Error Logs</Text>
          <Text style={styles.adminButtonSub}>Client errors & stalls by email</Text>
        </View>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.brand[700] + '22',
    borderRadius: theme.borderRadius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.brand[600] + '44',
  },
  stacked: { marginTop: 8 },
  textWrap: { marginLeft: 10 },
  adminButtonText: { fontSize: theme.fontSize.md, fontWeight: theme.fontWeight.semibold, color: palette.brand[300] },
  adminButtonSub: { fontSize: theme.fontSize.xs, color: palette.brand[500], marginTop: 2 },
});
