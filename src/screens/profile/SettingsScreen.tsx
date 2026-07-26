import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { IconButton } from '../../components/primitives/IconButton';
import { Chip } from '../../components/primitives/Chip';
import { Icon, type IconName } from '../../components/icon/Icon';
import { Dialog } from '../../components/feedback/Dialog';
import { Skeleton } from '../../components/primitives/Skeleton';
import { useSettings, useUpdateSettings } from '../../hooks/useSettings';
import { useThemeStore, type ThemeMode } from '../../store/themeStore';
import { useAuth } from '../../hooks/useAuth';
import { useUiStore } from '../../store/uiStore';
import type { AppLanguage, NotificationCategory } from '../../types/models';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Settings'>;

const THEME_OPTIONS: { label: string; value: ThemeMode; icon: IconName }[] = [
  { label: 'System', value: 'system', icon: 'system' },
  { label: 'Light', value: 'light', icon: 'sun' },
  { label: 'Dark', value: 'dark', icon: 'moon' },
];

const LANGUAGE_LABEL: Record<AppLanguage, string> = { en: 'English', hi: 'Hindi', es: 'Spanish', fr: 'French' };

const NOTIF_LABEL: Record<NotificationCategory, string> = {
  course: 'Course updates',
  live: 'Live classes',
  community: 'Community activity',
  system: 'App announcements',
};

export function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const mode = useThemeStore(s => s.mode);
  const setMode = useThemeStore(s => s.setMode);
  const settingsQuery = useSettings();
  const updateSettings = useUpdateSettings();
  const { logout } = useAuth();
  const showSnackbar = useUiStore(s => s.showSnackbar);

  const [logoutVisible, setLogoutVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);

  const settings = settingsQuery.data;

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />
        <Text style={[theme.typography.title1, { color: theme.colors.onSurface }]}>Settings</Text>
      </View>

      <SettingsGroup title="Appearance">
        <View style={{ flexDirection: 'row', gap: 8, paddingVertical: 4 }}>
          {THEME_OPTIONS.map(option => (
            <Chip key={option.value} label={option.label} icon={option.icon} selected={mode === option.value} onPress={() => setMode(option.value)} />
          ))}
        </View>
      </SettingsGroup>

      {!settings ? (
        <Skeleton height={180} radius={16} style={{ marginTop: 20 }} />
      ) : (
        <>
          <SettingsGroup title="Language">
            <SettingsRow
              icon="language"
              label="App language"
              value={LANGUAGE_LABEL[settings.language]}
              onPress={() => {
                const order: AppLanguage[] = ['en', 'hi', 'es', 'fr'];
                const next = order[(order.indexOf(settings.language) + 1) % order.length];
                updateSettings.mutate({ language: next });
              }}
            />
          </SettingsGroup>

          <SettingsGroup title="Notifications">
            {(Object.keys(NOTIF_LABEL) as NotificationCategory[]).map(key => (
              <ToggleRow
                key={key}
                label={NOTIF_LABEL[key]}
                value={settings.notificationsEnabled[key]}
                onChange={v => updateSettings.mutate({ notificationsEnabled: { ...settings.notificationsEnabled, [key]: v } })}
              />
            ))}
          </SettingsGroup>

          <SettingsGroup title="Privacy">
            <ToggleRow
              label="Public profile"
              value={settings.privacy.publicProfile}
              onChange={v => updateSettings.mutate({ privacy: { ...settings.privacy, publicProfile: v } })}
            />
            <ToggleRow
              label="Show learning activity"
              value={settings.privacy.showLearningActivity}
              onChange={v => updateSettings.mutate({ privacy: { ...settings.privacy, showLearningActivity: v } })}
            />
          </SettingsGroup>
        </>
      )}

      <SettingsGroup title="Security">
        <SettingsRow icon="lock" label="Change password" onPress={() => showSnackbar({ text: 'Password change flow would open here.', tone: 'primary' })} />
      </SettingsGroup>

      <SettingsGroup title="Support">
        <SettingsRow icon="help" label="Help center" onPress={() => showSnackbar({ text: 'Help center would open here.', tone: 'primary' })} />
        <SettingsRow icon="info" label="About" onPress={() => setAboutVisible(true)} />
      </SettingsGroup>

      <Pressable onPress={() => setLogoutVisible(true)} style={[styles.logoutRow, { borderColor: theme.colors.error, borderRadius: theme.radius.lg }]}>
        <Icon name="logout" size={18} color={theme.colors.error} />
        <Text style={[theme.typography.labelLarge, { color: theme.colors.error }]}>Log out</Text>
      </Pressable>

      <Dialog
        visible={logoutVisible}
        title="Log out?"
        description="You’ll need to sign back in to continue learning."
        onRequestClose={() => setLogoutVisible(false)}
        secondaryAction={{ label: 'Cancel', onPress: () => setLogoutVisible(false) }}
        primaryAction={{ label: 'Log out', variant: 'filled', onPress: () => { setLogoutVisible(false); logout(); } }}
      />

      <Dialog
        visible={aboutVisible}
        title="Edtech"
        description="Version 1.0.0 (mock build). A premium learning experience — courses, live classes, and community in one place."
        onRequestClose={() => setAboutVisible(false)}
        primaryAction={{ label: 'Close', onPress: () => setAboutVisible(false) }}
      />
    </Screen>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ marginTop: theme.spacing.xl }}>
      <Text style={[theme.typography.labelMedium, { color: theme.colors.onSurfaceVariant, marginBottom: 8 }]}>{title.toUpperCase()}</Text>
      <View style={{ backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.lg, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({ icon, label, value, onPress }: { icon: IconName; label: string; value?: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Icon name={icon} size={18} color={theme.colors.onSurfaceVariant} />
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurface, flex: 1 }]}>{label}</Text>
      {value && <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>{value}</Text>}
      <Icon name="chevronRight" size={18} color={theme.colors.onSurfaceVariant} />
    </Pressable>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurface, flex: 1 }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: theme.colors.outlineVariant, true: theme.colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  logoutRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, padding: 16, marginTop: 32, marginBottom: 24 },
});
