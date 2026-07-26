import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { TextField } from '../../components/primitives/TextField';
import { IconButton } from '../../components/primitives/IconButton';
import { useAuth } from '../../hooks/useAuth';
import { ApiError } from '../../api/client';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const theme = useTheme();
  const { login, isLoggingIn, loginError } = useAuth();
  const [email, setEmail] = useState('ananya.sharma@demo.app');
  const [password, setPassword] = useState('');

  const errorMessage = loginError instanceof ApiError ? loginError.message : loginError ? 'Something went wrong.' : null;

  const handleLogin = async () => {
    try {
      await login({ email, password, rememberMe: true });
    } catch {
      // surfaced via loginError
    }
  };

  return (
    <Screen scroll>
      <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />

      <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.lg }]}>
        Welcome back
      </Text>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs }]}>
        Log in to pick up right where you left off.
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
        />
        <TextField
          label="Password"
          leftIcon="lock"
          value={password}
          onChangeText={setPassword}
          isPassword
          placeholder="Enter your password"
          errorText={errorMessage ?? undefined}
        />

        <Pressable onPress={() => navigation.navigate('ForgotPassword')} hitSlop={8} style={{ alignSelf: 'flex-end' }}>
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Forgot password?</Text>
        </Pressable>

        <Button label="Log in" onPress={handleLogin} loading={isLoggingIn} size="lg" fullWidth />

        <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant, textAlign: 'center' }]}>
          Demo tip: any password works for a seeded account (e.g. ananya.sharma@demo.app).
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>New here? </Text>
        <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Create an account</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
});
