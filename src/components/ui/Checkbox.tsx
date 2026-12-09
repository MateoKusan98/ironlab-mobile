import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme, palette } from '../../theme';
import { InlineIcon } from './InlineIcon';
import { Check } from 'phosphor-react-native';

export interface CheckboxProps {
  label?: string;
  checked: boolean;
  onValueChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked,
  onValueChange,
  disabled,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, disabled && styles.disabled]}
      activeOpacity={0.8}
      onPress={() => onValueChange(!checked)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
    >
      <View
        style={[
          styles.box,
          checked ? styles.boxChecked : styles.boxUnchecked,
        ]}
      >
        {checked && <InlineIcon icon={Check} style={styles.checkIcon} />}
      </View>

      {label && (
        <Text style={[theme.typography.textSm, styles.label]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.xs,
  },
  disabled: {
    opacity: 0.5,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxUnchecked: {
    borderColor: palette.gray[600],
    backgroundColor: 'transparent',
  },
  boxChecked: {
    borderColor: palette.brand[600],
    backgroundColor: palette.brand[600],
  },
  checkIcon: {
    color: palette.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  label: {
    marginLeft: theme.spacing.sm,
    color: palette.gray[200],
    fontWeight: theme.fontWeight.medium,
  },
});
