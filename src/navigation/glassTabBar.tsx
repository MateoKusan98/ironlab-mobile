import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import type { Icon } from 'phosphor-react-native';
import { theme, palette, alpha } from '../theme';

/**
 * The bottom tab bar both role shells share (client and coach). They were two
 * hand-copied option blocks; a style change had to be made twice.
 */

const TAB_ICON_SIZE = 22;

/** The active tab's icon sits on a small brand-tinted glass pill — the selected state reads at a glance. */
const TabIcon: React.FC<{ icon: Icon; color: string; focused: boolean }> = ({ icon: IconComponent, color, focused }) => (
  <View style={[styles.pill, focused && styles.pillActive]}>
    <IconComponent size={TAB_ICON_SIZE} color={color} weight={focused ? 'fill' : 'regular'} />
  </View>
);

/**
 * Screen options for a glass tab bar. `iconFor` maps a route name to its icon;
 * routes without one render no icon.
 */
export function glassTabBarOptions(routeName: string, iconFor: Record<string, Icon>): BottomTabNavigationOptions {
  const icon = iconFor[routeName];
  return {
    headerShown: false,
    tabBarStyle: styles.bar,
    tabBarActiveTintColor: palette.brand[400],
    tabBarInactiveTintColor: theme.colors.textTertiary,
    tabBarLabelStyle: styles.label,
    tabBarIcon: icon ? ({ color, focused }) => <TabIcon icon={icon} color={color} focused={focused} /> : undefined,
  };
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: theme.glass.bar,
    borderTopColor: theme.glass.borderTop,
    borderTopWidth: StyleSheet.hairlineWidth,
    height: 88,
    paddingBottom: 24,
    paddingTop: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: theme.fontWeight.semibold,
    marginTop: 2,
  },
  pill: {
    width: 52,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: alpha(palette.brand[500], 0.16),
  },
});
