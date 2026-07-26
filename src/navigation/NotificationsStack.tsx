import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NotificationsStackParamList } from './types';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { CourseDetailsScreen } from '../screens/learning/CourseDetailsScreen';
import { VideoPlayerScreen } from '../screens/learning/VideoPlayerScreen';

const Stack = createNativeStackNavigator<NotificationsStackParamList>();

export function NotificationsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NotificationsMain" component={NotificationsScreen} />
      <Stack.Screen name="CourseDetails" component={CourseDetailsScreen} />
      <Stack.Screen name="VideoPlayer" component={VideoPlayerScreen} options={{ presentation: 'fullScreenModal' }} />
    </Stack.Navigator>
  );
}
