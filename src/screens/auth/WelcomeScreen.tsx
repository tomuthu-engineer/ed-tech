import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Button } from '../../components/primitives/Button';
import { Icon } from '../../components/icon/Icon';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const theme = useTheme();
  const { colors } = theme;

  return (
    <Screen>
      <View style={styles.brandWrap}>
        <View style={[styles.logo, { backgroundColor: colors.primary, borderRadius: theme.radius.xl }]}>
          <Icon name="graduationCap" size={30} color={colors.onPrimary} />
        </View>
        <Text style={[theme.typography.displayMedium, { color: colors.onSurface, marginTop: theme.spacing.xl }]}>
          Edtech
        </Text>
        <Text
          style={[
            theme.typography.bodyLarge,
            { color: colors.onSurfaceVariant, marginTop: theme.spacing.sm, textAlign: 'center' },
          ]}
        >
          Courses, live classes, and a community — all in one focused place.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button label="Log in" onPress={() => navigation.navigate('Login')} size="lg" fullWidth />
        <Button label="Create an account" onPress={() => navigation.navigate('Register')} size="lg" variant="tonal" fullWidth />

        <View style={styles.dividerRow}>
          <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
          <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]}>or continue with</Text>
          <View style={[styles.line, { backgroundColor: colors.outlineVariant }]} />
        </View>

        <View style={styles.socialRow}>
          <Button label="Google" onPress={() => {}} variant="outlined" style={{ flex: 1 }} />
          <Button label="Apple" onPress={() => {}} variant="outlined" style={{ flex: 1 }} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: 12, paddingBottom: 24 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  socialRow: { flexDirection: 'row', gap: 12 },
});
