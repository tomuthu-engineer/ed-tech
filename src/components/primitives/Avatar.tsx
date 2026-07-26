import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';

type AvatarProps = {
  uri?: string;
  name: string;
  size?: number;
  ring?: 'none' | 'live' | 'active';
};

export function Avatar({ uri, name, size = 44, ring = 'none' }: AvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const initials = getInitials(name);
  const ringColor = ring === 'live' ? theme.colors.live : ring === 'active' ? theme.colors.success : undefined;

  return (
    <View
      style={[
        styles.ringWrap,
        ringColor && { borderWidth: 2, borderColor: ringColor, borderRadius: (size + 6) / 2, padding: 2 },
      ]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          accessibilityIgnoresInvertColors
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: theme.colors.secondaryContainer,
            },
          ]}
        >
          <Text
            style={[theme.typography.labelLarge, { color: theme.colors.onSecondaryContainer, fontSize: size * 0.36 }]}
          >
            {initials}
          </Text>
        </View>
      )}
    </View>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

const styles = StyleSheet.create({
  ringWrap: { alignItems: 'center', justifyContent: 'center' },
  fallback: { alignItems: 'center', justifyContent: 'center' },
});
