import React, { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type GorhomBottomSheet from '@gorhom/bottom-sheet';
import { useTheme } from '../../theme';
import { Screen } from '../../components/layout/Screen';
import { Tabs } from '../../components/primitives/Tabs';
import { FAB } from '../../components/primitives/FAB';
import { Avatar } from '../../components/primitives/Avatar';
import { IconButton } from '../../components/primitives/IconButton';
import { Icon } from '../../components/icon/Icon';
import { CommunityPostCard } from '../../components/cards/CommunityPostCard';
import { Skeleton } from '../../components/primitives/Skeleton';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { AppBottomSheet } from '../../components/feedback/BottomSheet';
import {
  useAddComment,
  useBookmarkPost,
  useCommunityFeed,
  useComments,
  useFollowAuthor,
  useLikeComment,
  useLikePost,
} from '../../hooks/useCommunity';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import type { Post } from '../../types/models';
import type { CommunityStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CommunityStackParamList, 'CommunityMain'>;

const FILTERS: { label: string; value: 'forYou' | 'following' }[] = [
  { label: 'For You', value: 'forYou' },
  { label: 'Following', value: 'following' },
];

export function CommunityScreen({ navigation }: Props) {
  const theme = useTheme();
  const showSnackbar = useUiStore(s => s.showSnackbar);

  const [filterIndex, setFilterIndex] = useState(0);
  const filter = FILTERS[filterIndex].value;
  const feedQuery = useCommunityFeed(filter);

  const likePost = useLikePost();
  const bookmarkPost = useBookmarkPost();
  const followAuthor = useFollowAuthor();

  const commentsSheetRef = useRef<GorhomBottomSheet>(null);
  const [activePost, setActivePost] = useState<Post | null>(null);

  const posts = feedQuery.data?.pages.flatMap(p => p.items) ?? [];

  const openComments = (post: Post) => {
    setActivePost(post);
    commentsSheetRef.current?.snapToIndex(1);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen padded={false} edges={['top']}>
        <View style={{ paddingHorizontal: theme.screenPadding }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
            <Text style={[theme.typography.largeTitle, { color: theme.colors.onSurface, fontWeight: '700' }]}>Community</Text>
          </View>
          <View style={{ marginTop: theme.spacing.md }}>
            <Tabs tabs={FILTERS.map(f => f.label)} activeIndex={filterIndex} onChange={setFilterIndex} />
          </View>
        </View>

        {feedQuery.isLoading ? (
          <View style={{ padding: theme.screenPadding, gap: 16 }}>
            {[0, 1, 2].map(i => (
              <Skeleton key={i} height={160} radius={16} />
            ))}
          </View>
        ) : feedQuery.isError ? (
          <ErrorState error={feedQuery.error} onRetry={feedQuery.refetch} />
        ) : posts.length === 0 ? (
          <EmptyState icon="community" title="No posts yet" description="Be the first to share something with the community." />
        ) : (
          <FlatList
            data={posts}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingHorizontal: theme.screenPadding, paddingBottom: 100 }}
            onEndReachedThreshold={0.4}
            onEndReached={() => feedQuery.hasNextPage && feedQuery.fetchNextPage()}
            ListFooterComponent={feedQuery.isFetchingNextPage ? <Skeleton height={100} radius={16} style={{ marginTop: 12 }} /> : null}
            renderItem={({ item }) => (
              <CommunityPostCard
                post={item}
                onPress={() => openComments(item)}
                onLike={() => likePost.mutate(item)}
                onComment={() => openComments(item)}
                onShare={() => showSnackbar({ text: 'Share sheet would open here.', tone: 'primary' })}
                onBookmark={() => bookmarkPost.mutate(item)}
                onFollow={() => followAuthor.mutate(item)}
                onPressAuthor={() => {}}
              />
            )}
          />
        )}
      </Screen>

      <FAB
        icon="plus"
        label="Post"
        accessibilityLabel="Create a post"
        onPress={() => navigation.navigate('CreatePost')}
      />

      <AppBottomSheet ref={commentsSheetRef} snapPoints={['65%', '92%']}>
        {activePost && <CommentsSheet post={activePost} />}
      </AppBottomSheet>
    </View>
  );
}

function CommentsSheet({ post }: { post: Post }) {
  const theme = useTheme();
  const user = useAuthStore(s => s.user);
  const commentsQuery = useComments(post.id);
  const addComment = useAddComment(post.id);
  const likeComment = useLikeComment(post.id);
  const [draft, setDraft] = useState('');

  const handleSend = async () => {
    if (!draft.trim()) return;
    await addComment.mutateAsync({ text: draft.trim() });
    setDraft('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Text style={[theme.typography.title2, { color: theme.colors.onSurface, marginBottom: theme.spacing.md }]}>
        Comments ({post.commentsCount})
      </Text>

      <FlatList
        data={commentsQuery.data ?? []}
        keyExtractor={item => item.id}
        style={{ flex: 1 }}
        ListEmptyComponent={
          commentsQuery.isLoading ? (
            <Skeleton height={80} radius={12} />
          ) : (
            <EmptyState icon="message" title="No comments yet" description="Be the first to reply." />
          )
        }
        renderItem={({ item }) => (
          <View style={styles.commentRow}>
            <Avatar uri={item.authorAvatarUrl} name={item.authorName} size={32} />
            <View style={{ flex: 1 }}>
              <Text style={[theme.typography.labelLarge, { color: theme.colors.onSurface }]}>{item.authorName}</Text>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant, marginTop: 2 }]}>{item.text}</Text>
            </View>
            <Pressable onPress={() => likeComment.mutate(item.id)} style={styles.commentLike} hitSlop={8}>
              <Icon name="heart" size={16} color={item.isLiked ? theme.colors.error : theme.colors.onSurfaceVariant} fill={item.isLiked ? theme.colors.error : undefined} />
              {item.likesCount > 0 && (
                <Text style={[theme.typography.caption, { color: theme.colors.onSurfaceVariant }]}>{item.likesCount}</Text>
              )}
            </Pressable>
          </View>
        )}
      />

      <View style={styles.composerRow}>
        <Avatar uri={user?.avatarUrl} name={user?.name ?? 'You'} size={32} />
        <BottomSheetTextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Add a comment…"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          style={[theme.typography.bodyMedium, styles.commentInput, { color: theme.colors.onSurface, borderColor: theme.colors.outlineVariant }]}
        />
        <IconButton name="sendHorizontal" accessibilityLabel="Send comment" variant="filled" onPress={handleSend} disabled={!draft.trim()} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  composerRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingTop: 8 },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10 },
  commentLike: { alignItems: 'center', gap: 2, width: 32 },
  commentInput: { flex: 1, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
});
