import React, { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../../theme';
import { Avatar } from '../../components/primitives/Avatar';
import { Button } from '../../components/primitives/Button';
import { IconButton } from '../../components/primitives/IconButton';
import { Icon } from '../../components/icon/Icon';
import { useAuthStore } from '../../store/authStore';
import { useCreatePost } from '../../hooks/useCommunity';
import type { CommunityStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<CommunityStackParamList, 'CreatePost'>;

const MAX_IMAGES = 4;

/** Stand-in for a device gallery pick — the app has no native photo picker linked yet. */
function pickMockImage(): string {
  const seed = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  return `https://picsum.photos/seed/${seed}/600/600`;
}

export function CreatePostScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const createPost = useCreatePost();
  const scrollViewRef = useRef<ScrollView>(null);

  const [draft, setDraft] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const canAddImage = images.length < MAX_IMAGES;
  const canPost = draft.trim().length > 0 || images.length > 0;

  const handleAddImage = () => {
    if (!canAddImage) return;
    setImages(prev => [...prev, pickMockImage()]);
    requestAnimationFrame(() => scrollViewRef.current?.scrollToEnd({ animated: true }));
  };

  const handleRemoveImage = (uri: string) => {
    setImages(prev => prev.filter(i => i !== uri));
  };

  const handlePost = async () => {
    if (!canPost) return;
    await createPost.mutateAsync({ text: draft.trim(), images });
    navigation.goBack();
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      <View
        style={[
          styles.header,
          { paddingHorizontal: theme.screenPadding, borderBottomColor: theme.colors.outlineVariant },
        ]}
      >
        <IconButton name="close" accessibilityLabel="Cancel" onPress={() => navigation.goBack()} />
        <Text style={[theme.typography.title3, styles.headerTitle, { color: theme.colors.onSurface }]}>
          Create Post
        </Text>
        <Button label="Post" size="md" onPress={handlePost} loading={createPost.isPending} disabled={!canPost} />
      </View>

      {/*
        iOS: KeyboardAvoidingView shifts this container up via `padding`.
        Android: left undefined on purpose — windowSoftInputMode="adjustResize" (RN default)
        already resizes the view; fighting it with a second behavior causes double-offset jumps.
        The generous ScrollView bottom padding below is what keeps content clear of the keyboard.
      */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 70 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: theme.screenPadding, paddingBottom: insets.bottom + 220 },
          ]}
        >
          <View style={[styles.composeRow, { marginTop: theme.spacing.xl }]}>
            <Avatar uri={user?.avatarUrl} name={user?.name ?? 'You'} size={40} />
            <TextInput
              style={[theme.typography.bodyLarge, styles.input, { color: theme.colors.onSurface }]}
              placeholder="Share your thoughts with the community…"
              placeholderTextColor={theme.colors.onSurfaceVariant}
              value={draft}
              onChangeText={setDraft}
              multiline
              autoFocus
            />
          </View>

          {images.length > 0 && (
            <View style={[styles.imagesRow, { marginTop: theme.spacing.md }]}>
              {images.map(uri => (
                <View key={uri} style={styles.thumbWrap}>
                  <Image source={{ uri }} style={[styles.thumb, { borderRadius: theme.radius.md }]} />
                  <Pressable
                    onPress={() => handleRemoveImage(uri)}
                    accessibilityRole="button"
                    accessibilityLabel="Remove image"
                    style={[styles.removeButton, { backgroundColor: theme.colors.onSurface }]}
                    hitSlop={6}
                  >
                    <Icon name="close" size={14} color={theme.colors.surface} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <Pressable
            onPress={handleAddImage}
            disabled={!canAddImage}
            accessibilityRole="button"
            accessibilityLabel="Add photo"
            style={[
              styles.addPhotoButton,
              {
                marginTop: theme.spacing.lg,
                borderColor: theme.colors.outlineVariant,
                opacity: canAddImage ? 1 : 0.4,
              },
            ]}
          >
            <Icon name="imagePlus" size={20} color={theme.colors.primary} />
            <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>Add photo</Text>
            <Text style={[theme.typography.caption, styles.imageCount, { color: theme.colors.onSurfaceVariant }]}>
              {images.length}/{MAX_IMAGES}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { flex: 1, textAlign: 'center' },
  scrollContent: { flexGrow: 1 },
  composeRow: { flexDirection: 'row', gap: 12 },
  input: { flex: 1, minHeight: 120, paddingTop: 8, textAlignVertical: 'top' },
  imagesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: { width: 88, height: 88 },
  thumb: { width: 88, height: 88 },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  imageCount: { marginLeft: 'auto' },
});
