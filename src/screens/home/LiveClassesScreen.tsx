import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { IconButton } from '../../components/primitives/IconButton';
import { Tabs } from '../../components/primitives/Tabs';
import { UpcomingClassCard } from '../../components/cards/UpcomingClassCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { useUpcomingLiveSessions } from '../../hooks/useLive';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'LiveClasses'>;

const TABS = ['All Sessions', 'Live Now', 'Upcoming'];

export function LiveClassesScreen({ navigation }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const [tabIndex, setTabIndex] = useState(0);

  const liveQuery = useUpcomingLiveSessions();
  const sessions = liveQuery.data ?? [];

  const filteredSessions = sessions.filter(session => {
    if (tabIndex === 1) return session.status === 'live';
    if (tabIndex === 2) return session.status === 'upcoming';
    return true;
  });

  return (
    <Screen padded={false}>
      {/* Top Bar */}
      <View style={[styles.header, { paddingHorizontal: theme.screenPadding }]}>
        <IconButton
          name="arrowLeft"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
        />
        <Text style={[theme.typography.title2, { color: colors.onSurface, fontWeight: '700' }]}>
          Live Classes
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={{ paddingHorizontal: theme.screenPadding, marginTop: theme.spacing.sm }}>
        <Tabs tabs={TABS} activeIndex={tabIndex} onChange={setTabIndex} />
      </View>

      {/* Live Sessions List */}
      <View style={{ flex: 1, paddingHorizontal: theme.screenPadding, paddingTop: theme.spacing.md }}>
        {liveQuery.isLoading ? (
          <View style={styles.list}>
            <Skeleton height={110} radius={16} />
            <Skeleton height={110} radius={16} />
          </View>
        ) : liveQuery.isError ? (
          <ErrorState error={liveQuery.error} onRetry={liveQuery.refetch} />
        ) : filteredSessions.length === 0 ? (
          <EmptyState
            icon="live"
            title="No sessions found"
            description="Check back later for newly scheduled live streams and workshops."
          />
        ) : (
          <FlatList
            data={filteredSessions}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingBottom: 40, gap: 16 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <UpcomingClassCard
                session={item}
                onPress={() => {}}
              />
            )}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  list: {
    gap: 16,
  },
});
