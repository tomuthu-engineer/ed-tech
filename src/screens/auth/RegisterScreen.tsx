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

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const { register, isRegistering, registerError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const errorMessage =
    registerError instanceof ApiError ? registerError.message : registerError ? 'Something went wrong.' : null;

  const handleRegister = async () => {
    try {
      await register({ name, email, password });
    } catch {
      // surfaced via registerError
    }
  };

  const canSubmit = name.trim().length > 1 && email.includes('@') && password.length >= 6;

  return (
    <Screen scroll>
      <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />

      <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, marginTop: theme.spacing.lg }]}>
        Create your account
      </Text>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurfaceVariant, marginTop: theme.spacing.xs }]}>
        Start learning in under a minute.
      </Text>

      <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.lg }}>
        <TextField label="Full name" leftIcon="profile" value={name} onChangeText={setName} placeholder="Your name" />
        <TextField
          label="Email"
          leftIcon="mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
          errorText={errorMessage ?? undefined}
        />
        <TextField
          label="Password"
          leftIcon="lock"
          value={password}
          onChangeText={setPassword}
          isPassword
          placeholder="At least 6 characters"
          helperText="Use at least 6 characters."
        />

        <Button label="Create account" onPress={handleRegister} loading={isRegistering} disabled={!canSubmit} size="lg" fullWidth />

        <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant, textAlign: 'center' }]}>
          By continuing, you agree to our Terms and Privacy Policy.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>Already have an account? </Text>
        <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
          <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Log in</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
});
