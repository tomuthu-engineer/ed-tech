import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { TextField } from '../../components/primitives/TextField';
import { IconButton } from '../../components/primitives/IconButton';
import { useAuth } from '../../hooks/useAuth';
import { ApiError } from '../../api/client';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const theme = useTheme();
  const { requestOtp, isRequestingOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    setError(null);
    try {
      await requestOtp(email);
      navigation.navigate('OtpVerification', { email, purpose: 'reset' });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Couldn’t send the code. Please try again.');
    }
  };

  return (
    <Screen scroll>
      <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />

      <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.lg }]}>
        Forgot password?
      </Text>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs }]}>
        Enter your email and we’ll send a verification code.
      </Text>

      <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.lg }}>
        <TextField
          label="Email"
          leftIcon="mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          errorText={error ?? undefined}
        />
        <Button label="Send code" onPress={handleSend} loading={isRequestingOtp} disabled={!email.includes('@')} size="lg" fullWidth />
      </View>
    </Screen>
  );
}
