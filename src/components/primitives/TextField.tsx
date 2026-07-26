import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '../../theme';
import { Icon, type IconName } from '../icon/Icon';
import { IconButton } from './IconButton';

type TextFieldProps = TextInputProps & {
  label?: string;
  helperText?: string;
  errorText?: string;
  leftIcon?: IconName;
  isPassword?: boolean;
};

export function TextField({
  label,
  helperText,
  errorText,
  leftIcon,
  isPassword,
  style,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const { colors } = theme;
  const [focused, setFocused] = useState(false);
  const [secure, setSecure] = useState(!!isPassword);
  const hasError = !!errorText;

  const borderColor = hasError ? colors.error : focused ? colors.primary : colors.outlineVariant;

  return (
    <View style={styles.wrap}>
      {label && (
        <Text style={[theme.typography.labelLarge, { color: colors.onSurfaceVariant, marginBottom: 6 }]}>{label}</Text>
      )}
      <View
        style={[
          styles.field,
          {
            borderColor,
            borderWidth: focused || hasError ? 1.5 : 1,
            backgroundColor: colors.surfaceContainerLow,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.lg,
          },
        ]}
      >
        {leftIcon && <Icon name={leftIcon} size={20} color={colors.onSurfaceVariant} />}
        <TextInput
          {...rest}
          secureTextEntry={secure}
          placeholderTextColor={colors.onSurfaceVariant}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[theme.typography.bodyLarge, styles.input, { color: colors.onSurface }, style]}
        />
        {isPassword && (
          <IconButton
            name={secure ? 'eye' : 'eyeOff'}
            accessibilityLabel={secure ? 'Show password' : 'Hide password'}
            variant="plain"
            size={18}
            onPress={() => setSecure(s => !s)}
            style={{ width: 32, height: 32 }}
          />
        )}
      </View>
      {(helperText || errorText) && (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: hasError ? colors.error : colors.onSurfaceVariant, marginTop: 6 },
          ]}
        >
          {errorText ?? helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 },
  input: { flex: 1, paddingVertical: 14 },
});
