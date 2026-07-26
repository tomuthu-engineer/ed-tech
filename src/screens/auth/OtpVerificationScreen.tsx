import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { IconButton } from '../../components/primitives/IconButton';
import { useAuth, DEMO_OTP_CODE } from '../../hooks/useAuth';
import { ApiError } from '../../api/client';
import type { AuthStackParamList } from '../../navigation/types';

const CODE_LENGTH = 6;

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerification'>;

export function OtpVerificationScreen({ navigation, route }: Props) {
  const { email, purpose } = route.params;
  const theme = useTheme();
  const { verifyOtp, isVerifyingOtp, requestOtp } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleVerify = async (value: string) => {
    setError(null);
    try {
      await verifyOtp({ email, code: value });
      if (purpose === 'reset') navigation.replace('ResetPassword', { email });
      else navigation.replace('Login');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Verification failed.');
    }
  };

  return (
    <Screen scroll>
      <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />

      <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.lg }]}>
        Enter verification code
      </Text>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs }]}>
        We sent a {CODE_LENGTH}-digit code to {email}.
      </Text>

      <Pressable onPress={() => inputRef.current?.focus()} style={[styles.boxRow, { marginTop: theme.spacing.xxl }]}>
        {Array.from({ length: CODE_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.box,
              {
                borderColor: error ? theme.colors.error : code.length === i ? theme.colors.primary : theme.colors.outlineVariant,
                borderRadius: theme.radius.md,
                backgroundColor: theme.colors.surfaceContainerLow,
              },
            ]}
          >
            <Text style={[theme.typography.title2, { color: theme.colors.onSurface }]}>{code[i] ?? ''}</Text>
          </View>
        ))}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={text => {
          const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
          setCode(digits);
          if (digits.length === CODE_LENGTH) handleVerify(digits);
        }}
        keyboardType="number-pad"
        maxLength={CODE_LENGTH}
        style={styles.hiddenInput}
        autoFocus
      />

      {error && <Text style={[theme.typography.bodySmall, { color: theme.colors.error, marginTop: theme.spacing.md }]}>{error}</Text>}

      <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.lg }]}>
        Demo code: {DEMO_OTP_CODE}
      </Text>

      <Button
        label="Verify"
        onPress={() => handleVerify(code)}
        loading={isVerifyingOtp}
        disabled={code.length !== CODE_LENGTH}
        size="lg"
        fullWidth
        style={{ marginTop: theme.spacing.xxl }}
      />
      <Pressable onPress={() => requestOtp(email)} hitSlop={8} style={{ alignSelf: 'center', marginTop: theme.spacing.lg }}>
        <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Resend code</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  boxRow: { flexDirection: 'row', justifyContent: 'space-between' },
  box: { width: 48, height: 56, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  hiddenInput: { position: 'absolute', opacity: 0, height: 1, width: 1 },
});
