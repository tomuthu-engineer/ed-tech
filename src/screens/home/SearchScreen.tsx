import React, { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { SearchBar } from '../../components/primitives/SearchBar';
import { IconButton } from '../../components/primitives/IconButton';
import { Chip } from '../../components/primitives/Chip';
import { CourseCard } from '../../components/cards/CourseCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useCourses } from '../../hooks/useCourses';
import { courseCategories } from '../../mocks/seedContent';
import type { HomeStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Search'>;

export function SearchScreen({ navigation }: Props) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const resultsQuery = useCourses({ query, category: category ?? undefined });
  const hasSearched = query.trim().length > 0 || !!category;

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: theme.screenPadding, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <IconButton name="arrowLeft" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={{ marginLeft: -12 }} />
        <View style={{ flex: 1 }}>
          <SearchBar value={query} onChangeText={setQuery} />
        </View>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={courseCategories}
        keyExtractor={c => c}
        style={{ marginTop: 12, flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: theme.screenPadding, gap: 8 }}
        renderItem={({ item }) => <Chip label={item} selected={category === item} onPress={() => setCategory(category === item ? null : item)} />}
      />

      <View style={{ flex: 1, paddingHorizontal: theme.screenPadding, paddingTop: 16 }}>
        {!hasSearched ? (
          <EmptyState icon="search" title="Search the catalog" description="Find courses by title, topic, or instructor." />
        ) : resultsQuery.isLoading ? (
          <View style={{ gap: 12 }}>
            <Skeleton height={90} radius={16} />
            <Skeleton height={90} radius={16} />
          </View>
        ) : (resultsQuery.data ?? []).length === 0 ? (
          <EmptyState icon="search" title="No results" description="Try a different search term." />
        ) : (
          <FlatList
            data={resultsQuery.data}
            keyExtractor={item => item.id}
            contentContainerStyle={{ gap: 12, paddingBottom: 40 }}
            renderItem={({ item }) => (
              <CourseResultRow
                title={item.title}
                subtitle={`${item.instructor.name} · ${item.category}`}
                onPress={() => navigation.navigate('CourseDetails', { courseId: item.id })}
              />
            )}
          />
        )}
      </View>
    </Screen>
  );
}

function CourseResultRow({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={{ backgroundColor: theme.colors.surfaceContainerLow, borderRadius: theme.radius.md, padding: theme.spacing.md }}
    >
      <Text style={[theme.typography.labelLarge, { color: theme.colors.onSurface }]}>{title}</Text>
      <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant, marginTop: 2 }]}>{subtitle}</Text>
    </Pressable>
  );
}
