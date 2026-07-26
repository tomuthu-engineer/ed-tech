import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, absoluteFillStyle } from '../../theme';
import { Icon } from '../../components/icon/Icon';
import { IconButton } from '../../components/primitives/IconButton';
import { Button } from '../../components/primitives/Button';
import { Tabs } from '../../components/primitives/Tabs';
import { Chip } from '../../components/primitives/Chip';
import { useLesson, useLessons, useMarkLessonComplete, useToggleLessonDownload, useUpdateLastPosition } from '../../hooks/useLessons';
import { useEnrollment } from '../../hooks/useCourses';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import type { CourseStackParams } from '../../navigation/types';

type Props = NativeStackScreenProps<CourseStackParams, 'VideoPlayer'>;

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const QUALITY_OPTIONS = ['Auto', '1080p', '720p', '480p'];
const TAB_LABELS = ['Overview', 'Notes', 'Bookmarks'];

type Note = { id: string; atSeconds: number; text: string };

export function VideoPlayerScreen({ navigation, route }: Props) {
  const { courseId, lessonId } = route.params;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const userId = useAuthStore(s => s.user?.id);
  const showSnackbar = useUiStore(s => s.showSnackbar);

  const lessonQuery = useLesson(lessonId);
  const allLessonsQuery = useLessons(courseId);
  const enrollmentQuery = useEnrollment(courseId);
  const markComplete = useMarkLessonComplete();
  const updateLastPosition = useUpdateLastPosition();
  const toggleDownload = useToggleLessonDownload();

  const [isPlaying, setIsPlaying] = useState(true);
  const [position, setPosition] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState('Auto');
  const [captionsOn, setCaptionsOn] = useState(false);
  const [sheet, setSheet] = useState<'none' | 'speed' | 'quality'>('none');
  const [tab, setTab] = useState(0);
  const [noteDraft, setNoteDraft] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const trackWidth = useRef(1);

  const duration = lessonQuery.data?.durationSeconds ?? 0;
  const isDownloaded = useAuthStore(s => s.user?.downloadedLessonIds.includes(lessonId)) ?? false;
  const isCompleted = enrollmentQuery.data?.completedLessonIds.includes(lessonId) ?? false;

  useEffect(() => {
    setPosition(0);
    setIsPlaying(true);
  }, [lessonId]);

  useEffect(() => {
    if (!isPlaying || !duration) return;
    const interval = setInterval(() => {
      setPosition(prev => Math.min(prev + speed, duration));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, duration, speed]);

  useEffect(() => {
    if (duration && position >= duration) {
      setIsPlaying(false);
      if (!isCompleted) markComplete.mutate({ courseId, lessonId });
    }
  }, [position, duration, isCompleted, courseId, lessonId, markComplete]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (position > 0) updateLastPosition.mutate({ courseId, lessonId });
    }, 4000);
    return () => clearTimeout(timer);
  }, [position, courseId, lessonId, updateLastPosition]);

  const orderedLessons = useMemo(
    () => [...(allLessonsQuery.data ?? [])].sort((a, b) => a.order - b.order),
    [allLessonsQuery.data],
  );
  const currentIndex = orderedLessons.findIndex(l => l.id === lessonId);
  const nextLesson = currentIndex >= 0 ? orderedLessons[currentIndex + 1] : undefined;
  const prevLesson = currentIndex >= 0 ? orderedLessons[currentIndex - 1] : undefined;

  const seekTo = (ratio: number) => setPosition(Math.max(0, Math.min(duration, ratio * duration)));

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <View style={styles.player}>
        <Image source={{ uri: lessonQuery.data?.thumbnailUrl }} style={absoluteFillStyle} blurRadius={isPlaying ? 0 : 2} />
        <View style={styles.scrim} />

        <View style={[styles.topBar, { top: insets.top + 8 }]}>
          <IconButton name="arrowLeft" accessibilityLabel="Close player" onPress={() => navigation.goBack()} color="#FFFFFF" />
          <Text style={[theme.typography.labelLarge, styles.topTitle]} numberOfLines={1}>
            {lessonQuery.data?.title}
          </Text>
          <IconButton name="pip" accessibilityLabel="Picture in picture" onPress={() => showSnackbar({ text: 'Picture-in-picture would open here.', tone: 'primary' })} color="#FFFFFF" />
        </View>

        <View style={styles.centerControls}>
          <IconButton
            name="rewind"
            accessibilityLabel="Back 10 seconds"
            size={24}
            color="#FFFFFF"
            onPress={() => setPosition(p => Math.max(0, p - 10))}
          />
          <Pressable
            onPress={() => setIsPlaying(p => !p)}
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
            style={styles.playButton}
          >
            <Icon name={isPlaying ? 'pause' : 'play'} size={30} color="#FFFFFF" />
          </Pressable>
          <IconButton
            name="forward"
            accessibilityLabel="Forward 10 seconds"
            size={24}
            color="#FFFFFF"
            onPress={() => setPosition(p => Math.min(duration, p + 10))}
          />
        </View>

        <View style={styles.bottomControls}>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
          <Pressable
            onLayout={e => (trackWidth.current = e.nativeEvent.layout.width)}
            onPress={e => seekTo(e.nativeEvent.locationX / trackWidth.current)}
            style={styles.track}
          >
            <View style={[styles.trackFill, { width: `${duration ? (position / duration) * 100 : 0}%` }]} />
          </Pressable>

          <View style={styles.controlChips}>
            <Chip label={`${speed}x`} onPress={() => setSheet('speed')} size="sm" />
            <Chip label={quality} onPress={() => setSheet('quality')} size="sm" />
            <IconButton
              name="captions"
              accessibilityLabel="Toggle captions"
              size={18}
              color={captionsOn ? theme.colors.primary : '#FFFFFF'}
              onPress={() => setCaptionsOn(v => !v)}
            />
            <IconButton
              name="download"
              accessibilityLabel={isDownloaded ? 'Remove download' : 'Download lesson'}
              size={18}
              color={isDownloaded ? theme.colors.primary : '#FFFFFF'}
              onPress={() => userId && toggleDownload.mutate(lessonId)}
            />
          </View>
        </View>

        {sheet !== 'none' && (
          <Pressable style={styles.sheetBackdrop} onPress={() => setSheet('none')}>
            <View style={[styles.sheetCard, { backgroundColor: theme.colors.surfaceContainerHigh, borderRadius: theme.radius.lg }]}>
              {(sheet === 'speed' ? SPEED_OPTIONS.map(String) : QUALITY_OPTIONS).map(option => (
                <Pressable
                  key={option}
                  onPress={() => {
                    if (sheet === 'speed') setSpeed(Number(option));
                    else setQuality(option);
                    setSheet('none');
                  }}
                  style={styles.sheetRow}
                >
                  <Text style={[theme.typography.bodyLarge, { color: theme.colors.onSurface }]}>
                    {sheet === 'speed' ? `${option}x` : option}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        )}
      </View>

      <View style={[styles.sheetContent, { backgroundColor: theme.colors.background }]}>
        <View style={{ paddingHorizontal: theme.screenPadding, paddingTop: theme.spacing.md }}>
          <Tabs tabs={TAB_LABELS} activeIndex={tab} onChange={setTab} />
        </View>

        <View style={{ padding: theme.screenPadding, gap: theme.spacing.lg, flex: 1 }}>
          {tab === 0 && (
            <View style={{ gap: theme.spacing.lg }}>
              <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurfaceVariant }]}>
                {lessonQuery.data?.description}
              </Text>
              <View style={styles.navRow}>
                <Button
                  label="Previous"
                  variant="outlined"
                  leftIcon="chevronLeft"
                  disabled={!prevLesson}
                  onPress={() => prevLesson && navigation.setParams({ lessonId: prevLesson.id })}
                  style={{ flex: 1 }}
                />
                <Button
                  label="Next lesson"
                  variant="filled"
                  rightIcon="chevronRight"
                  disabled={!nextLesson}
                  onPress={() => nextLesson && navigation.setParams({ lessonId: nextLesson.id })}
                  style={{ flex: 1 }}
                />
              </View>
              {!isCompleted && (
                <Button
                  label="Mark as complete"
                  variant="tonal"
                  leftIcon="checkCircle"
                  onPress={() => markComplete.mutate({ courseId, lessonId })}
                  fullWidth
                />
              )}
            </View>
          )}

          {tab === 1 && (
            <View style={{ flex: 1, gap: theme.spacing.md }}>
              <View style={styles.noteInputRow}>
                <TextInput
                  value={noteDraft}
                  onChangeText={setNoteDraft}
                  placeholder={`Add a note at ${formatTime(position)}`}
                  placeholderTextColor={theme.colors.onSurfaceVariant}
                  style={[theme.typography.bodyMedium, styles.noteInput, { color: theme.colors.onSurface, borderColor: theme.colors.outlineVariant }]}
                />
                <Button
                  label="Add"
                  onPress={() => {
                    if (!noteDraft.trim()) return;
                    setNotes(prev => [{ id: `${Date.now()}`, atSeconds: position, text: noteDraft.trim() }, ...prev]);
                    setNoteDraft('');
                  }}
                />
              </View>
              {notes.length === 0 ? (
                <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>
                  Notes you take are saved to this lesson for this session.
                </Text>
              ) : (
                notes.map(note => (
                  <Pressable key={note.id} onPress={() => setPosition(note.atSeconds)} style={styles.noteRow}>
                    <Text style={[theme.typography.labelMedium, { color: theme.colors.primary }]}>{formatTime(note.atSeconds)}</Text>
                    <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurface, flex: 1 }]}>{note.text}</Text>
                  </Pressable>
                ))
              )}
            </View>
          )}

          {tab === 2 && (
            <View style={{ gap: theme.spacing.md }}>
              <Button
                label={`Bookmark this moment (${formatTime(position)})`}
                variant="tonal"
                leftIcon="bookmark"
                onPress={() => setBookmarks(prev => Array.from(new Set([...prev, Math.floor(position)])).sort((a, b) => a - b))}
                fullWidth
              />
              {bookmarks.length === 0 ? (
                <Text style={[theme.typography.bodySmall, { color: theme.colors.onSurfaceVariant }]}>No bookmarks yet.</Text>
              ) : (
                bookmarks.map(b => (
                  <Pressable key={b} onPress={() => setPosition(b)} style={styles.noteRow}>
                    <Icon name="bookmark" size={16} color={theme.colors.primary} />
                    <Text style={[theme.typography.bodyMedium, { color: theme.colors.onSurface }]}>{formatTime(b)}</Text>
                  </Pressable>
                ))
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  player: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', justifyContent: 'space-between' },
  scrim: { ...absoluteFillStyle, backgroundColor: 'rgba(0,0,0,0.28)' },
  topBar: { position: 'absolute', left: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 2 },
  topTitle: { flex: 1, color: '#FFFFFF' },
  centerControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomControls: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { color: '#FFFFFF', fontSize: 12 },
  track: { height: 20, justifyContent: 'center' },
  trackFill: { height: 4, borderRadius: 2, backgroundColor: '#FFFFFF' },
  controlChips: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  sheetBackdrop: { ...absoluteFillStyle, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheetCard: { padding: 8, margin: 16 },
  sheetRow: { paddingVertical: 12, paddingHorizontal: 12 },
  sheetContent: { flex: 1 },
  navRow: { flexDirection: 'row', gap: 12 },
  noteInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  noteInput: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
