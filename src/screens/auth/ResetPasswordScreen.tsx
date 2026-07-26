import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { TextField } from '../../components/primitives/TextField';
import { useAuth } from '../../hooks/useAuth';
import { useUiStore } from '../../store/uiStore';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const theme = useTheme();
  const { resetPassword, isResettingPassword } = useAuth();
  const showSnackbar = useUiStore(s => s.showSnackbar);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const mismatch = confirm.length > 0 && password !== confirm;
  const canSubmit = password.length >= 6 && password === confirm;

  const handleReset = async () => {
    await resetPassword({ email, newPassword: password });
    showSnackbar({ text: 'Password updated. Please log in.', tone: 'success' });
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <Screen scroll>
      <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.lg }]}>
        Set a new password
      </Text>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs }]}>
        Make it something you’ll remember.
      </Text>

      <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.lg }}>
        <TextField label="New password" leftIcon="lock" value={password} onChangeText={setPassword} isPassword placeholder="At least 6 characters" />
        <TextField
          label="Confirm password"
          leftIcon="lock"
          value={confirm}
          onChangeText={setConfirm}
          isPassword
          placeholder="Re-enter your password"
          errorText={mismatch ? 'Passwords don’t match.' : undefined}
        />
        <Button label="Reset password" onPress={handleReset} loading={isResettingPassword} disabled={!canSubmit} size="lg" fullWidth />
      </View>
    </Screen>
  );
}
