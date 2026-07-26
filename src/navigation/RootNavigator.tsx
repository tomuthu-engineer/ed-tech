import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useTheme } from '../theme';
import { useAuthStore } from '../store/authStore';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';

export function RootNavigator() {
  const theme = useTheme();
  const hasHydrated = useAuthStore(s => s.hasHydrated);
  const status = useAuthStore(s => s.status);
  const restore = useAuthStore(s => s.restore);

  useEffect(() => {
    if (hasHydrated && status === 'idle') {
      restore();
    }
  }, [hasHydrated, status, restore]);

  if (!hasHydrated || status === 'idle') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  return status === 'authenticated' ? <AppNavigator /> : <AuthNavigator />;
}
