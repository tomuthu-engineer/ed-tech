import React, { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme, absoluteFillStyle } from '../../theme';
import { Icon } from '../icon/Icon';
import { Avatar } from '../primitives/Avatar';
import { IconButton } from '../primitives/IconButton';
import { Badge } from '../primitives/Badge';
import type { Post } from '../../types/models';

type CommunityPostCardProps = {
  post: Post;
  onPress: () => void;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
  onBookmark: () => void;
  onFollow: () => void;
  onPressAuthor: () => void;
};

const DOUBLE_TAP_WINDOW_MS = 280;

export function CommunityPostCard({
  post,
  onPress,
  onLike,
  onComment,
  onShare,
  onBookmark,
  onFollow,
  onPressAuthor,
}: CommunityPostCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const { width: windowWidth } = useWindowDimensions();
  const mediaSize = windowWidth - theme.screenPadding * 2;

  const lastTap = useRef(0);
  const heartScale = useSharedValue(0);
  const likeScale = useSharedValue(1);
  const [activeImage, setActiveImage] = useState(0);

  const triggerLikeBounce = () => {
    likeScale.value = withSequence(withSpring(1.3, { damping: 10, stiffness: 300 }), withSpring(1));
  };

  const handleDoubleTapMedia = () => {
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_WINDOW_MS) {
      if (!post.isLiked) {
        onLike();
        triggerLikeBounce();
      }
      heartScale.value = withSequence(
        withSpring(1, { damping: 8, stiffness: 220 }),
        withTiming(1, { duration: 400 }),
        withTiming(0, { duration: 200 }),
      );
    }
    lastTap.current = now;
  };

  const heartOverlayStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartScale.value,
  }));

  const likeButtonStyle = useAnimatedStyle(() => ({ transform: [{ scale: likeScale.value }] }));

  return (
    <Pressable onPress={onPress} style={[styles.card, { borderColor: colors.outlineVariant }]}>
      <View style={styles.header}>
        <Pressable onPress={onPressAuthor} style={styles.headerLeft} hitSlop={4}>
          <Avatar uri={post.authorAvatarUrl} name={post.authorName} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={[theme.typography.labelLarge, { color: colors.onSurface }]} numberOfLines={1}>
              {post.authorName}
            </Text>
            <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant }]} numberOfLines={1}>
              {post.authorHeadline} · {timeAgo(post.createdAt)}
            </Text>
          </View>
        </Pressable>

        {!post.isFollowingAuthor && (
          <Pressable onPress={onFollow} hitSlop={6}>
            <Text style={[theme.typography.labelLarge, { color: colors.primary }]}>Follow</Text>
          </Pressable>
        )}
      </View>

      {post.courseId && (
        <View style={{ marginTop: 6 }}>
          <Badge label={post.communityName} tone="primary" />
        </View>
      )}

      {!!post.text && (
        <Text style={[theme.typography.bodyLarge, { color: colors.onSurface, marginTop: theme.spacing.sm }]}>
          {post.text}
        </Text>
      )}

      {(post.type === 'image' || post.type === 'carousel') && post.images.length > 0 && (
        <Pressable onPress={handleDoubleTapMedia} style={{ marginTop: theme.spacing.sm }}>
          <Image
            source={{ uri: post.images[activeImage] }}
            style={[styles.media, { width: mediaSize, height: mediaSize, borderRadius: theme.radius.lg }]}
          />
          {post.images.length > 1 && (
            <View style={styles.dotsRow}>
              {post.images.map((_, i) => (
                <Pressable key={i} onPress={() => setActiveImage(i)} hitSlop={8}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: i === activeImage ? '#FFFFFF' : 'rgba(255,255,255,0.5)' },
                    ]}
                  />
                </Pressable>
              ))}
            </View>
          )}
          <Animated.View style={[styles.heartOverlay, heartOverlayStyle]} pointerEvents="none">
            <Icon name="heart" size={84} color="#FFFFFF" fill="#FFFFFF" />
          </Animated.View>
        </Pressable>
      )}

      {post.type === 'video' && post.videoThumbnailUrl && (
        <Pressable onPress={handleDoubleTapMedia} style={{ marginTop: theme.spacing.sm }}>
          <Image
            source={{ uri: post.videoThumbnailUrl }}
            style={[styles.media, { width: mediaSize, height: mediaSize * 0.6, borderRadius: theme.radius.lg }]}
          />
          <View style={styles.playOverlay}>
            <View style={styles.playButton}>
              <Icon name="play" size={22} color="#FFFFFF" />
            </View>
          </View>
        </Pressable>
      )}

      <View style={[styles.actionsRow, { marginTop: theme.spacing.sm }]}>
        <View style={styles.actionsLeft}>
          <Animated.View style={likeButtonStyle}>
            <IconButton
              name="heart"
              accessibilityLabel={post.isLiked ? 'Unlike post' : 'Like post'}
              onPress={() => {
                onLike();
                triggerLikeBounce();
              }}
              color={post.isLiked ? colors.error : colors.onSurfaceVariant}
              iconFilled={post.isLiked}
              size={22}
            />
          </Animated.View>
          <IconButton name="message" accessibilityLabel="Comment" onPress={onComment} size={21} />
          <IconButton name="share" accessibilityLabel="Share" onPress={onShare} size={20} />
        </View>
        <IconButton
          name="bookmark"
          accessibilityLabel={post.isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
          onPress={onBookmark}
          color={post.isBookmarked ? colors.primary : colors.onSurfaceVariant}
          iconFilled={post.isBookmarked}
          size={21}
        />
      </View>

      <Text style={[theme.typography.labelLarge, { color: colors.onSurface }]}>
        {formatCount(post.likesCount)} likes
      </Text>
      {post.commentsCount > 0 && (
        <Pressable onPress={onComment} hitSlop={4}>
          <Text style={[theme.typography.bodySmall, { color: colors.onSurfaceVariant, marginTop: 2 }]}>
            View all {post.commentsCount} comments
          </Text>
        </Pressable>
      )}
    </Pressable>
  );
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

const styles = StyleSheet.create({
  card: { paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  media: {},
  dotsRow: { position: 'absolute', bottom: 10, alignSelf: 'center', flexDirection: 'row', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  heartOverlay: { ...absoluteFillStyle, alignItems: 'center', justifyContent: 'center' },
  playOverlay: { ...absoluteFillStyle, alignItems: 'center', justifyContent: 'center' },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actionsLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
